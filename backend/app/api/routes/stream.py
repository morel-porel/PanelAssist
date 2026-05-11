# backend/app/api/routes/stream.py
import asyncio
import logging
import time
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.services.asr_integration_service import ASRIntegrationService
from app.services.transcript_repository import TranscriptRepository

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/stream", tags=["stream"])


@router.websocket("/audio")
async def audio_stream(websocket: WebSocket, db: DBSession = Depends(get_db)):
    await websocket.accept()

    repo = TranscriptRepository(db)
    asr = ASRIntegrationService()
    sequence_number = 0

    # Extract session/student context from query params
    session_id = websocket.query_params.get("session_id", "unknown")
    student_id = websocket.query_params.get("student_id", None)

    try:
        while True:
            start = time.monotonic()

            # Receive binary audio chunk from client
            audio_chunk = await websocket.receive_bytes()

            # Forward to AssemblyAI and get transcript segments
            async def single_chunk():
                yield audio_chunk

            results = await asr.stream_transcription(single_chunk())

            for text in results:
                if not text.strip():
                    continue

                elapsed = time.monotonic() - start
                if elapsed > 3.0:
                    logger.warning(
                        f"End-to-end latency exceeded 3s: {elapsed:.2f}s"
                    )

                # Persist to DB
                repo.save_segment(
                    session_id=session_id,
                    student_id=student_id,
                    text=text,
                    sequence_number=sequence_number,
                )
                sequence_number += 1

                # Push transcript segment back to client
                await websocket.send_json({
                    "type": "transcript_segment",
                    "text": text,
                    "sequence_number": sequence_number,
                })

    except WebSocketDisconnect:
        logger.info(f"WebSocket disconnected — session {session_id}")