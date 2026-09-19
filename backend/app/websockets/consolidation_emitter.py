# backend/app/websockets/consolidation_emitter.py
import logging
from collections import defaultdict

from fastapi import WebSocket
from starlette.websockets import WebSocketState

from app.schemas.consolidation import ConsolidationView

logger = logging.getLogger(__name__)


class ConsolidationWebSocketEmitter:
    def __init__(self) -> None:
        self._connections: dict[str, set[WebSocket]] = defaultdict(set)

    async def connect(self, websocket: WebSocket, session_id: str) -> None:
        await websocket.accept()
        self._connections[session_id].add(websocket)

    def disconnect(self, websocket: WebSocket, session_id: str) -> None:
        connections = self._connections.get(session_id)

        if not connections:
            return

        connections.discard(websocket)

        if not connections:
            self._connections.pop(session_id, None)

    async def emit_score_update(
        self,
        session_id: str,
        consolidation_view: ConsolidationView,
    ) -> None:
        await self._broadcast(
            session_id,
            {
                "type": "consolidation_changed",
                "payload": {"session_id": session_id, "student_id": consolidation_view.student_id},
            },
        )

    async def emit_submission_error(
        self,
        session_id: str,
        student_id: str,
        panelist_id: str,
        message: str = "Score submission failed. Please resubmit.",
    ) -> None:
        await self._broadcast(
            session_id,
            {
                "type": "submission_error",
                "payload": {
                    "session_id": session_id,
                    "student_id": student_id,
                    "panelist_id": panelist_id,
                    "message": message,
                },
            },
        )

    async def _broadcast(self, session_id: str, event: dict) -> None:
        stale_connections: list[WebSocket] = []

        for websocket in list(self._connections.get(session_id, set())):
            if websocket.client_state != WebSocketState.CONNECTED:
                stale_connections.append(websocket)
                continue

            try:
                await websocket.send_json(event)
            except RuntimeError:
                stale_connections.append(websocket)
            except Exception:
                logger.exception(
                    "Failed to emit consolidation event for session %s",
                    session_id,
                )
                stale_connections.append(websocket)

        for websocket in stale_connections:
            self.disconnect(websocket, session_id)


consolidation_websocket_emitter = ConsolidationWebSocketEmitter()
