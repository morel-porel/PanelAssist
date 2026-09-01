import logging
from collections import defaultdict
from datetime import datetime

from fastapi import WebSocket
from starlette.websockets import WebSocketState

from app.schemas.score_suggestion import ScoreSuggestion

logger = logging.getLogger(__name__)

ConnectionKey = tuple[str, str]


class ScoringWebSocketEmitter:
    def __init__(self) -> None:
        self._connections: dict[ConnectionKey, set[WebSocket]] = defaultdict(set)

    async def connect(self, websocket: WebSocket, session_id: str, panelist_id: str) -> None:
        await websocket.accept()
        self._connections[(session_id, panelist_id)].add(websocket)

    def disconnect(self, websocket: WebSocket, session_id: str, panelist_id: str) -> None:
        key = (session_id, panelist_id)
        connections = self._connections.get(key)

        if not connections:
            return

        connections.discard(websocket)

        if not connections:
            self._connections.pop(key, None)

    async def emit(
        self,
        *,
        session_id: str,
        panelist_id: str,
        student_id: str | None,
        sequence_number: int,
        transcript_snapshot: str,
        suggestions: list[ScoreSuggestion],
    ) -> None:
        payload = {
            "type": "score_suggestions",
            "session_id": session_id,
            "panelist_id": panelist_id,
            "student_id": student_id,
            "sequence_number": sequence_number,
            "transcript_snapshot": transcript_snapshot,
            "suggestions": [
                suggestion.model_dump(mode="json") for suggestion in suggestions
            ],
        }

        await self._broadcast(session_id, panelist_id, payload)

    async def emit_claim_retrieval(
        self,
        *,
        session_id: str,
        panelist_id: str,
        student_id: str,
        transcript_segment_id: str,
        claim_text: str,
        detected_at: datetime,
        results: list[dict],
        latency_ms: int,
    ) -> None:
        await self._broadcast(
            session_id,
            panelist_id,
            {
                "type": "claim_retrieval",
                "session_id": session_id,
                "student_id": student_id,
                "transcript_segment_id": transcript_segment_id,
                "claim_text": claim_text,
                "detected_at": detected_at.isoformat(),
                "results": results,
                "retrieval_latency_ms": latency_ms,
            },
        )

    async def emit_claim_retrieval_error(
        self,
        *,
        session_id: str,
        panelist_id: str,
        student_id: str,
        transcript_segment_id: str,
        claim_text: str,
        detected_at: datetime,
    ) -> None:
        await self._broadcast(
            session_id,
            panelist_id,
            {
                "type": "claim_retrieval_error",
                "session_id": session_id,
                "student_id": student_id,
                "transcript_segment_id": transcript_segment_id,
                "claim_text": claim_text,
                "detected_at": detected_at.isoformat(),
                "message": "Automatic evidence retrieval is temporarily unavailable.",
            },
        )

    async def _broadcast(
        self,
        session_id: str,
        panelist_id: str,
        payload: dict,
    ) -> None:
        stale_connections: list[WebSocket] = []

        for websocket in list(self._connections.get((session_id, panelist_id), set())):
            if websocket.client_state != WebSocketState.CONNECTED:
                stale_connections.append(websocket)
                continue

            try:
                await websocket.send_json(payload)
            except RuntimeError:
                stale_connections.append(websocket)
            except Exception:
                logger.exception(
                    "Failed to emit score suggestions for session %s panelist %s",
                    session_id,
                    panelist_id,
                )
                stale_connections.append(websocket)

        for websocket in stale_connections:
            self.disconnect(websocket, session_id, panelist_id)


scoring_websocket_emitter = ScoringWebSocketEmitter()
