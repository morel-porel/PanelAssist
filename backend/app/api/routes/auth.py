# backend/app/api/routes/auth.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.models.rubric import MIN_RUBRIC_CRITERIA
from app.models.session import SessionPanelist
from app.services.panelist_credentials import credential_matches
from app.schemas.auth import (
    PanelistSlot,
    SessionLoginRequest,
    SessionLoginResponse,
    SessionPanelistSlotsResponse,
    StudentInfo,
)
from app.services.session_repository import SessionRepository
from app.core.security import verify_password, create_session_jwt

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.get("/session-panelists", response_model=SessionPanelistSlotsResponse)
def session_panelist_slots(session_code: str, db: DBSession = Depends(get_db)):
    repo = SessionRepository(db)

    session = repo.find_by_code(session_code)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid code — try again",
        )

    panelists = repo.get_ordered_panelists(session.session_id)

    return SessionPanelistSlotsResponse(
        panelist_slots=[
            PanelistSlot(slot=index, label=name or f"Panelist {index + 1}")
            for index, (_panelist_id, name) in enumerate(panelists)
        ]
    )


@router.post("/session-login", response_model=SessionLoginResponse)
def session_login(payload: SessionLoginRequest, db: DBSession = Depends(get_db)):
    repo = SessionRepository(db)

    # 1. Find session by code
    session = repo.find_by_code(payload.session_code)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid code — try again",
        )

    # 2. Verify password
    if not verify_password(payload.password, session.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid code — try again",
        )

    # 3. Build student list
    students = repo.get_students(session.session_id)
    student_list = [
        StudentInfo(
            student_id=s.student_id,
            name=s.name,
            defense_order=s.defense_order,
        )
        for s in students
    ]

    # 4. Resolve the default only when no rubric has been attached.
    rubric_config = repo.resolve_rubric_config(session.rubric_id)
    if rubric_config is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Attached rubric could not be loaded",
        )
    if not repo.is_rubric_usable(rubric_config):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=(
                f"Attached rubric must include at least {MIN_RUBRIC_CRITERIA} usable criteria"
            ),
        )

    # 5. Assign panelist identity from the selected login slot.
    panelists = repo.get_ordered_panelists(session.session_id)
    panelist_ids = [panelist_id for panelist_id, _name in panelists]

    if payload.panelist_slot is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Panelist slot is required",
        )

    if payload.panelist_slot >= len(panelist_ids):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid panelist selection",
        )

    panelist_id, panelist_name = panelists[payload.panelist_slot]
    panelist_display_name = panelist_name or f"Panelist {payload.panelist_slot + 1}"

    assignment = db.query(SessionPanelist).filter(
        SessionPanelist.session_id == session.session_id,
        SessionPanelist.panelist_id == panelist_id,
    ).first()
    if not credential_matches(assignment, payload.panelist_key):
        raise HTTPException(401, "Invalid individual panelist access code; contact the session owner")

    # 6. Issue JWT
    token = create_session_jwt(
        session_id=session.session_id,
        panelist_id=panelist_id,
        rubric_config=rubric_config,
        student_list=[s.model_dump() for s in student_list],
        credential_version=assignment.credential_version,
    )

    return SessionLoginResponse(
        jwt_token=token,
        session_id=session.session_id,
        panelist_id=panelist_id,
        panelist_name=panelist_display_name,
        rubric_config=rubric_config,
        student_list=student_list,
    )
