import asyncio
import logging
from datetime import datetime

from app.db.base import SessionLocal
from app.models.retrieval_log import RetrievalLog
from app.models.student import Student
from app.services.scoring_websocket_emitter import scoring_websocket_emitter
from app.services.semantic_retrieval import SemanticRetrievalEngine

logger = logging.getLogger(__name__)


def _retrieve_and_log(*, session_id: str, student_id: str, claim_text: str) -> tuple[list[dict], int]:
    with SessionLocal() as db:
        student = db.query(Student).filter(
            Student.student_id == student_id,
            Student.session_id == session_id,
        ).first()
        if not student:
            raise ValueError("Claim student does not belong to the session")

        results, latency_ms = SemanticRetrievalEngine(db).query(
            query_text=claim_text,
            session_id=session_id,
        )
        db.add(
            RetrievalLog(
                session_id=session_id,
                student_id=student_id,
                query_text=claim_text,
                trigger_type="auto",
                results_count=len(results),
                latency_ms=latency_ms,
            )
        )
        db.commit()

        return (
            [
                {
                    "rank": result.rank,
                    "source_filename": result.source_filename,
                    "section_label": result.section_label,
                    "page_number": result.page_number,
                    "passage_text": result.passage_text,
                }
                for result in results
            ],
            latency_ms,
        )


async def process_automatic_claim(
    *,
    session_id: str,
    panelist_id: str,
    student_id: str,
    transcript_segment_id: str,
    claim_text: str,
    detected_at: datetime,
) -> None:
    try:
        logger.info(
            "Automatic claim retrieval started for session %s student %s",
            session_id,
            student_id,
        )
        results, latency_ms = await asyncio.to_thread(
            _retrieve_and_log,
            session_id=session_id,
            student_id=student_id,
            claim_text=claim_text,
        )
        await scoring_websocket_emitter.emit_claim_retrieval(
            session_id=session_id,
            panelist_id=panelist_id,
            student_id=student_id,
            transcript_segment_id=transcript_segment_id,
            claim_text=claim_text,
            detected_at=detected_at,
            results=results,
            latency_ms=latency_ms,
        )
        logger.info(
            "Automatic claim retrieval completed with %d results for session %s student %s",
            len(results),
            session_id,
            student_id,
        )
    except Exception:
        logger.exception(
            "Automatic claim retrieval failed for session %s student %s",
            session_id,
            student_id,
        )
        await scoring_websocket_emitter.emit_claim_retrieval_error(
            session_id=session_id,
            panelist_id=panelist_id,
            student_id=student_id,
            transcript_segment_id=transcript_segment_id,
            claim_text=claim_text,
            detected_at=detected_at,
        )
