from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.models.session import SessionPanelist
from app.models.user import User
from app.api.deps import require_admin
from app.schemas.admin import SessionCreateRequest, SessionCreateResponse
from app.schemas.rubrics import RubricConfig
from app.services.session_repository import SessionRepository
from app.core.security import hash_password

router = APIRouter(prefix="/api/sessions", tags=["sessions"])


@router.get("/{session_id}/panelists")
def get_session_panelists(session_id: str, db: DBSession = Depends(get_db)):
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
def get_session_rubric(session_id: str, db: DBSession = Depends(get_db)):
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
            detail="Attached rubric must include at least four usable criteria",
        )

    return RubricConfig.model_validate(rubric_config)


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
                detail="Rubric must include at least four usable criteria",
            )

    new_session = repo.create_session(
        title=payload.title,
        session_code=payload.session_code,
        password_hash=hash_password(payload.password),
        defense_date=payload.defense_date,
        defense_time=payload.defense_time,
        rubric_id=payload.rubric_id,
        created_by=admin["user_id"],
        panelist_ids=payload.panelist_ids,
        student_names=payload.student_names,
    )

    return SessionCreateResponse(
        session_id=new_session.session_id,
        session_code=new_session.session_code,
        title=new_session.title,
        status=new_session.status,
    )
