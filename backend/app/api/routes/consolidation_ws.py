# backend/app/api/routes/consolidation_ws.py
import logging

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from jose import JWTError
from sqlalchemy.orm import Session as DBSession

from app.core.security import decode_session_jwt
from app.db.base import get_db
from app.models.session import SessionPanelist
from app.websockets.consolidation_emitter import consolidation_websocket_emitter
from app.models.session import Session, SessionPanelist

logger = logging.getLogger(__name__)

router = APIRouter(tags=["consolidation"])


@router.websocket("/ws/consolidation/{session_id}")
async def consolidation_stream(
    websocket: WebSocket,
    session_id: str,
    db: DBSession = Depends(get_db),
):
    token = websocket.query_params.get("token")
    try:
        payload = decode_session_jwt(token) if token else None
    except JWTError:
        payload = None

    panelist_id = (payload or {}).get("panelist_id") or (payload or {}).get("sub")
    token_session_id = (payload or {}).get("session_id")
    assigned = (
        db.query(SessionPanelist).filter(
            SessionPanelist.session_id == session_id,
            SessionPanelist.panelist_id == panelist_id,
        ).first()
        if panelist_id and token_session_id == session_id
        else None
    )
    if not assigned:
        await websocket.close(code=1008, reason="Unauthorized session access")
        return
    session = db.query(Session).filter(Session.session_id == session_id).first()

    if not session or session.status == "Closed":
        await websocket.close(code=1008, reason="Session is closed")
        return
    await consolidation_websocket_emitter.connect(websocket, session_id)

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        logger.info("Consolidation WebSocket disconnected - session %s", session_id)
    finally:
        consolidation_websocket_emitter.disconnect(websocket, session_id)
