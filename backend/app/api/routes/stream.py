# backend/app/api/routes/stream.py
import asyncio
import logging
import time

from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect, HTTPException
from app.services.panelist_credentials import require_current_panelist_token
from jose import JWTError
from sqlalchemy.orm import Session as DBSession


from app.core.security import decode_session_jwt
from app.db.base import get_db
from app.models.rubric import MIN_RUBRIC_CRITERIA
from app.models.session import SessionPanelist
from app.models.student import Student
from app.services import nlp_scoring_engine
from app.services.asr_integration_service import ASRStreamingSession
from app.services.automatic_claim_retrieval import process_automatic_claim
from app.services.claim_detection import claim_detection_service
from app.services.scoring_websocket_emitter import scoring_websocket_emitter
from app.services.session_repository import SessionRepository
from app.services.transcript_repository import TranscriptRepository

logger = logging.getLogger(__name__)
_automatic_retrieval_tasks: set[asyncio.Task] = set()

router = APIRouter(prefix="/stream", tags=["stream"])


def _session_context_from_websocket(websocket: WebSocket) -> dict:
    context = {
        "session_id": None,
        "panelist_id": None,
        "rubric_config": None,
        "authenticated": False,
    }

    token = websocket.query_params.get("token")
    if not token:
        return context

    try:
        payload = decode_session_jwt(token)
    except JWTError:
        logger.warning("Ignoring invalid session websocket token")
        return context

    token_session_id = payload.get("session_id")
    token_panelist_id = payload.get("panelist_id") or payload.get("sub")
    requested_session_id = websocket.query_params.get("session_id")
    requested_panelist_id = websocket.query_params.get("panelist_id")
    if (
        not token_session_id
        or not token_panelist_id
        or (requested_session_id and requested_session_id != token_session_id)
        or (requested_panelist_id and requested_panelist_id != token_panelist_id)
    ):
        return context

    context["session_id"] = token_session_id
    context["panelist_id"] = token_panelist_id
    context["rubric_config"] = payload.get("rubric_config")
    context["payload"] = payload
    context["authenticated"] = True
    return context


def _criteria_from_rubric_config(rubric_config: dict | list | None) -> list[dict]:
    return SessionRepository.criteria_from_rubric_config(rubric_config)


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
    session_id = context["session_id"]
    panelist_id = context["panelist_id"]
    try:
        require_current_panelist_token(db, context.get("payload", {}), session_id, panelist_id)
    except HTTPException:
        await websocket.close(code=1008, reason="Sign in with your individual panelist access code")
        return

    student_id = websocket.query_params.get("student_id", None)
    rubric_config = context["rubric_config"]

    session = session_repo.find_by_id(session_id) if session_id else None
    assigned = (
        db.query(SessionPanelist).filter(
            SessionPanelist.session_id == session_id,
            SessionPanelist.panelist_id == panelist_id,
        ).first()
        if session_id and panelist_id
        else None
    )
    student = (
        db.query(Student).filter(
            Student.student_id == student_id,
            Student.session_id == session_id,
        ).first()
        if session_id and student_id
        else None
    )
    if not context["authenticated"] or not session or not assigned or not student:
        await websocket.send_json(
            {"type": "attribution_error", "message": "Invalid session, panelist, or active student."}
        )
        await websocket.close(code=1008, reason="Invalid student attribution context")
        return
    if session.status != "Active":
        await websocket.close(code=1008, reason="Session is not Active")
        return

    if rubric_config is None:
        rubric_config = session_repo.resolve_rubric_config(session.rubric_id)

    criteria = _criteria_from_rubric_config(rubric_config)
    if not session_repo.is_rubric_usable(rubric_config):
        await websocket.send_json(
            {
                "type": "rubric_error",
                "message": (
                    f"Attached rubric must include at least {MIN_RUBRIC_CRITERIA} usable criteria."
                ),
            }
        )
        await websocket.close(code=1008, reason="Invalid rubric configuration")
        return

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

                segment = repo.save_segment(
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
                        "student_id": student_id,
                        "text": text,
                        "sequence_number": sequence_number,
                    }
                )

                try:
                    is_claim = claim_detection_service.should_trigger(
                        session_id=session_id,
                        student_id=student_id,
                        text=text,
                        panelist_id=panelist_id,
                    )
                except Exception:
                    logger.exception(
                        "Claim detection failed for session %s student %s",
                        session_id,
                        student_id,
                    )
                    is_claim = False

                if is_claim:
                    logger.info(
                        "Claim candidate accepted for session %s student %s",
                        session_id,
                        student_id,
                    )
                    task = asyncio.create_task(
                        process_automatic_claim(
                            session_id=session_id,
                            panelist_id=panelist_id,
                            student_id=student_id,
                            transcript_segment_id=segment.segment_id,
                            claim_text=text,
                            detected_at=segment.captured_at,
                        )
                    )
                    _automatic_retrieval_tasks.add(task)
                    task.add_done_callback(_automatic_retrieval_tasks.discard)

    except WebSocketDisconnect:
        logger.info("WebSocket disconnected - session %s", session_id)
    finally:
        await asr.close()


@router.websocket("/scoring")
async def scoring_stream(websocket: WebSocket, db: DBSession = Depends(get_db)):
    context = _session_context_from_websocket(websocket)
    session_id = context["session_id"]
    panelist_id = context["panelist_id"]
    try:
        require_current_panelist_token(db, context.get("payload", {}), session_id, panelist_id)
    except HTTPException:
        await websocket.close(code=1008, reason="Sign in with your individual panelist access code")
        return


    assigned = (
        db.query(SessionPanelist).filter(
            SessionPanelist.session_id == session_id,
            SessionPanelist.panelist_id == panelist_id,
        ).first()
        if session_id and panelist_id
        else None
    )
    if not context["authenticated"] or not assigned:
        await websocket.close(code=1008, reason="Missing session_id or panelist_id")
        return
    session_repo = SessionRepository(db)
    session = session_repo.find_by_id(session_id)
    if not session or session.status == "Closed":
        await websocket.close(code=1008, reason="Session is closed")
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
