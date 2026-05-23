# backend/app/api/routes/consolidation_ws.py
import logging

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from app.websockets.consolidation_emitter import consolidation_websocket_emitter

logger = logging.getLogger(__name__)

router = APIRouter(tags=["consolidation"])


@router.websocket("/ws/consolidation/{session_id}")
async def consolidation_stream(websocket: WebSocket, session_id: str):
    await consolidation_websocket_emitter.connect(websocket, session_id)

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        logger.info("Consolidation WebSocket disconnected - session %s", session_id)
    finally:
        consolidation_websocket_emitter.disconnect(websocket, session_id)
