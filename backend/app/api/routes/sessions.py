from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.models.session import SessionPanelist
from app.models.user import User
from app.api.deps import require_admin
from app.schemas.admin import SessionCreateRequest, SessionCreateResponse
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