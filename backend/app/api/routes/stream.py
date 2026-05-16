# backend/app/api/routes/stream.py
import logging
import time

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect
from jose import JWTError
from sqlalchemy.orm import Session as DBSession

from app.core.security import decode_session_jwt
from app.db.base import get_db
from app.services import nlp_scoring_engine
from app.services.asr_integration_service import ASRStreamingSession
from app.services.scoring_websocket_emitter import scoring_websocket_emitter
from app.services.session_repository import SessionRepository
from app.services.transcript_repository import TranscriptRepository

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/stream", tags=["stream"])

DEFAULT_SCORING_CRITERIA = [
    {
        "criterion_id": "clarity",
        "criterion_name": "Clarity",
        "scale_min": 1,
        "scale_max": 5,
    },
    {
        "criterion_id": "pacing",
        "criterion_name": "Pacing",
        "scale_min": 1,
        "scale_max": 5,
    },
    {
        "criterion_id": "technical-vocabulary-use",
        "criterion_name": "Technical Vocabulary Use",
        "scale_min": 1,
        "scale_max": 5,
    },
    {
        "criterion_id": "coherence",
        "criterion_name": "Coherence",
        "scale_min": 1,
        "scale_max": 5,
    },
]


def _session_context_from_websocket(websocket: WebSocket) -> dict:
    context = {
        "session_id": websocket.query_params.get("session_id"),
        "panelist_id": websocket.query_params.get("panelist_id"),
        "rubric_config": None,
    }

    token = websocket.query_params.get("token")
    if not token:
        return context

    try:
        payload = decode_session_jwt(token)
    except JWTError:
        logger.warning("Ignoring invalid session websocket token")
        return context

    context["session_id"] = context["session_id"] or payload.get("session_id")
    context["panelist_id"] = context["panelist_id"] or payload.get("panelist_id")
    context["rubric_config"] = payload.get("rubric_config")
    return context


def _criteria_from_rubric_config(rubric_config: dict | list | None) -> list[dict]:
    if isinstance(rubric_config, list):
        return rubric_config

    if isinstance(rubric_config, dict):
        criteria = rubric_config.get("criteria") or rubric_config.get("rubric_config")
        if isinstance(criteria, list):
            return criteria

    return DEFAULT_SCORING_CRITERIA


def _sample_rate_from_websocket(websocket: WebSocket) -> int:
    raw_sample_rate = websocket.query_params.get("sample_rate")

    if not raw_sample_rate:
        return 16000

    try:
        sample_rate = int(raw_sample_rate)
    except ValueError:
        logger.warning("Invalid sample_rate=%s; using 16000", raw_sample_rate)
        return 16000

    if sample_rate <= 0:
        logger.warning("Invalid sample_rate=%s; using 16000", raw_sample_rate)
        return 16000

    return sample_rate


@router.websocket("/audio")
async def audio_stream(websocket: WebSocket, db: DBSession = Depends(get_db)):
    await websocket.accept()

    repo = TranscriptRepository(db)
    session_repo = SessionRepository(db)
    sequence_number = 0
    transcript_segments: list[str] = []

    context = _session_context_from_websocket(websocket)
    session_id = context["session_id"] or "unknown"
    panelist_id = context["panelist_id"] or "unknown"
    student_id = websocket.query_params.get("student_id", None)
    rubric_config = context["rubric_config"]

    if rubric_config is None and session_id != "unknown":
        session = session_repo.find_by_id(session_id)
        if session and session.rubric_id:
            rubric_config = session_repo.get_rubric_config(session.rubric_id)

    criteria = _criteria_from_rubric_config(rubric_config)
    sample_rate = _sample_rate_from_websocket(websocket)
    asr = ASRStreamingSession(sample_rate=sample_rate)
    asr_connected = await asr.connect()

    if not asr_connected:
        await websocket.send_json(
            {
                "type": "asr_error",
                "message": "Unable to connect to AssemblyAI streaming service.",
            }
        )

    try:
        while True:
            start = time.monotonic()

            audio_chunk = await websocket.receive_bytes()
            results = []
            if asr_connected:
                results = await asr.stream_audio(audio_chunk)

            for text in results:
                if not text.strip():
                    continue

                elapsed = time.monotonic() - start
                if elapsed > 3.0:
                    logger.warning(
                        "End-to-end latency exceeded 3s: %.2fs",
                        elapsed,
                    )

                repo.save_segment(
                    session_id=session_id,
                    student_id=student_id,
                    text=text,
                    sequence_number=sequence_number,
                )
                sequence_number += 1

                transcript_segments.append(text)
                transcript_snapshot = "\n".join(transcript_segments)
                suggestions = nlp_scoring_engine.analyzeTranscript(
                    transcript_snapshot,
                    criteria,
                )

                await scoring_websocket_emitter.emit(
                    session_id=session_id,
                    panelist_id=panelist_id,
                    student_id=student_id,
                    sequence_number=sequence_number,
                    transcript_snapshot=transcript_snapshot,
                    suggestions=suggestions,
                )

                await websocket.send_json(
                    {
                        "type": "transcript_segment",
                        "text": text,
                        "sequence_number": sequence_number,
                    }
                )

    except WebSocketDisconnect:
        logger.info("WebSocket disconnected - session %s", session_id)
    finally:
        await asr.close()


@router.websocket("/scoring")
async def scoring_stream(websocket: WebSocket):
    context = _session_context_from_websocket(websocket)
    session_id = context["session_id"]
    panelist_id = context["panelist_id"]

    if not session_id or not panelist_id:
        await websocket.close(code=1008, reason="Missing session_id or panelist_id")
        return

    await scoring_websocket_emitter.connect(websocket, session_id, panelist_id)

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        logger.info(
            "Scoring WebSocket disconnected - session %s panelist %s",
            session_id,
            panelist_id,
        )
    finally:
        scoring_websocket_emitter.disconnect(websocket, session_id, panelist_id)
