# backend/app/api/routes/consolidation_ws.py
import logging

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect, HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session as DBSession

from app.api.deps import authorize_session_access
from app.db.base import get_db
from app.websockets.consolidation_emitter import consolidation_websocket_emitter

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
        access = authorize_session_access(
            session_id=session_id,
            credentials=HTTPAuthorizationCredentials(scheme="Bearer", credentials=token) if token else None,
            db=db,
        )
    except HTTPException:
        await websocket.close(code=1008, reason="Unauthorized session access")
        return
    if access["session"].status == "Closed":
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
