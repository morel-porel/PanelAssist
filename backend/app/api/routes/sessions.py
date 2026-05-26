from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.models.session import SessionPanelist
from app.models.user import User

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
