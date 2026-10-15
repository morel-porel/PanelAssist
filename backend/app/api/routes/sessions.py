from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from datetime import datetime, timezone

from app.models.document import StudentDocument
from app.models.rubric import DEFAULT_RUBRIC_TEMPLATE, Rubric
from app.models.session import SessionPanelist
from app.models.student import Student
from app.models.user import User
from app.api.deps import require_admin, require_session_access
from app.schemas.admin import (
    SessionCreateRequest,
    SessionCreateResponse,
    SessionReadinessResponse,
    SessionStateResponse,
)
from app.services.document_indexing import INDEX_STATUS_READY
from app.schemas.rubrics import RubricConfig
from app.services.session_repository import SessionRepository
from app.core.security import hash_password
from app.services.panelist_credentials import issue_credential
from app.services.criterion_library import resolve_selection

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


@router.post("/{session_id}/panelists/{panelist_id}/credential")
def issue_panelist_credential(
    session_id: str,
    panelist_id: str,
    access: dict = Depends(require_session_access),
    db: DBSession = Depends(get_db),
):
    if access["role"] != "session_admin":
        raise HTTPException(403, "Only the session owner can issue panelist access codes")
    assignment = db.query(SessionPanelist).filter(
        SessionPanelist.session_id == session_id,
        SessionPanelist.panelist_id == panelist_id,
    ).with_for_update().first()
    if not assignment:
        raise HTTPException(404, "Panelist is not assigned to this session")
    secret = issue_credential(assignment)
    db.commit()
    # Returned once, never stored in plaintext or included in lists/reports.
    return JSONResponse(
        {"panelist_id": panelist_id, "access_code": secret},
        headers={"Cache-Control": "no-store"},
    )


def _readiness(session, db: DBSession, repo: SessionRepository) -> dict:
    panelist_rows = (
        db.query(SessionPanelist)
        .join(User, SessionPanelist.panelist_id == User.user_id)
        .filter(SessionPanelist.session_id == session.session_id)
        .all()
    )
    rubric_config = repo.resolve_rubric_config(session.rubric_id)
    documents = (
        db.query(StudentDocument)
        .filter(StudentDocument.session_id == session.session_id)
        .order_by(StudentDocument.uploaded_at.asc(), StudentDocument.doc_id.asc())
        .all()
    )
    checks = {
        "panelists_assigned": len(panelist_rows) > 0,
        "rubric_valid": repo.is_rubric_usable(rubric_config),
        # Preserve the original gate: a session needs an indexed evidence
        # document. Additional pending/failed uploads remain visible but do not
        # invalidate an already-ready document.
        "document_ready": any(
            document.indexing_status == INDEX_STATUS_READY
            for document in documents
        ),
    }
    students = (
        db.query(Student)
        .filter(Student.session_id == session.session_id)
        .order_by(Student.defense_order.asc())
        .all()
    )
    return {
        "session_id": session.session_id,
        "title": session.title,
        "status": session.status,
        "ready": all(checks.values()),
        "checks": checks,
        "student_list": [
            {
                "student_id": student.student_id,
                "name": student.name,
                "defense_order": student.defense_order,
            }
            for student in students
        ],
        "documents": [
            {
                "doc_id": document.doc_id,
                "filename": document.original_filename,
                "indexing_status": document.indexing_status,
                "failure_reason": document.failure_reason,
            }
            for document in documents
        ],
    }


@router.get("/{session_id}/panelists")
def get_session_panelists(
    session_id: str,
    _access: dict = Depends(require_session_access),
    db: DBSession = Depends(get_db),
):
    rows = (
        db.query(SessionPanelist.panelist_id, User.name)
        .outerjoin(User, SessionPanelist.panelist_id == User.user_id)
        .filter(SessionPanelist.session_id == session_id)
        .order_by(SessionPanelist.assigned_at.asc(), SessionPanelist.panelist_id.asc())
        .all()
    )
    return {
        "panelists": [
            {
                "panelist_id": panelist_id,
                "name": name or panelist_id,
            }
            for panelist_id, name in rows
        ]
    }


@router.get("/{session_id}/rubric", response_model=RubricConfig)
def get_session_rubric(
    session_id: str,
    _access: dict = Depends(require_session_access),
    db: DBSession = Depends(get_db),
):
    repo = SessionRepository(db)
    session = repo.find_by_id(session_id)

    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found",
        )

    rubric_config = repo.get_attached_rubric_config(session_id)
    if rubric_config is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No rubric attached to this session",
        )

    if not repo.is_rubric_usable(rubric_config):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Attached rubric must include valid, non-empty criteria",
        )

    return RubricConfig.model_validate(rubric_config)


@router.get("/{session_id}/readiness", response_model=SessionReadinessResponse)
def get_session_readiness(
    access: dict = Depends(require_session_access),
    db: DBSession = Depends(get_db),
):
    return _readiness(access["session"], db, SessionRepository(db))


@router.post("/{session_id}/start", response_model=SessionStateResponse)
def start_session(
    access: dict = Depends(require_session_access),
    db: DBSession = Depends(get_db),
):
    session = access["session"]
    if access["role"] != "session_admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Administrator access required")
    if session.status != "Pending":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Only Pending sessions can be started; session is {session.status}",
        )

    readiness = _readiness(session, db, SessionRepository(db))
    if not readiness["ready"]:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail={"message": "Session is not ready to start", **readiness},
        )

    session.status = "Active"
    db.commit()
    db.refresh(session)
    return {"session_id": session.session_id, "status": session.status}


@router.post("/{session_id}/close", response_model=SessionStateResponse)
def close_session(
    access: dict = Depends(require_session_access),
    db: DBSession = Depends(get_db),
):
    session = access["session"]
    if session.status != "Active":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Only Active sessions can be closed; session is {session.status}",
        )

    panelists = (
        db.query(SessionPanelist)
        .filter(SessionPanelist.session_id == session.session_id)
        .all()
    )
    for panelist in panelists:
        issue_credential(panelist)

    session.status = "Closed"
    session.closed_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(session)
    return {"session_id": session.session_id, "status": session.status}


@router.post("", response_model=SessionCreateResponse)
def create_session(
    payload: SessionCreateRequest,
    admin: dict = Depends(require_admin),
    db: DBSession = Depends(get_db),
):
    repo = SessionRepository(db)

    if repo.find_by_code(payload.session_code):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Session code already in use",
        )

    if payload.rubric_id:
        rubric_config = repo.get_rubric_config(payload.rubric_id)
        if rubric_config is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Rubric not found",
            )
        if not repo.is_rubric_usable(rubric_config):
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Rubric must include valid, non-empty criteria",
            )

    rubric_id = payload.rubric_id
    if payload.selected_criteria is not None:
        # Reuse immutable rubric JSON. The session and snapshot commit together.
        criteria = resolve_selection(db, admin['user_id'], payload.selected_criteria)
        snapshot = Rubric(name=f'{payload.title[:220]} assessment', criteria=criteria,
                          created_by=admin['user_id'], is_template=False)
        db.add(snapshot)
        db.flush()
        rubric_id = snapshot.rubric_id
    if rubric_id == DEFAULT_RUBRIC_TEMPLATE["rubric_id"] and db.get(Rubric, rubric_id) is None:
        # The built-in default has no DB row; use the existing nullable default link.
        rubric_id = None

    new_session = repo.create_session(
        title=payload.title,
        session_code=payload.session_code,
        password_hash=hash_password(payload.password),
        defense_date=payload.defense_date,
        defense_time=payload.defense_time,
        rubric_id=rubric_id,
        created_by=admin["user_id"],
        panelist_ids=payload.panelist_ids,
        student_names=payload.student_names,
        session_rubric=payload.selected_criteria is not None,
    )

    return SessionCreateResponse(
        session_id=new_session.session_id,
        session_code=new_session.session_code,
        title=new_session.title,
        status=new_session.status,
    )
