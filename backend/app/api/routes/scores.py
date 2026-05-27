# backend/app/api/routes/scores.py
import logging
from datetime import datetime, timezone

import anyio
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.schemas.scores import ScoreSubmitRequest, ScoreSubmitResponse
from app.services.score_audit_logger import ScoreAuditLogger
from app.services.score_consolidation import ScoreConsolidationEngine
from app.websockets.consolidation_emitter import consolidation_websocket_emitter

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/scores", tags=["scores"])

REQUIRED_CRITERIA = {
    "Clarity",
    "Pacing",
    "Technical Vocabulary Use",
    "Coherence",
}


@router.post("/submit", response_model=ScoreSubmitResponse)
def submit_scores(payload: ScoreSubmitRequest, db: DBSession = Depends(get_db)):

    # 1. Server-side validation - all 4 criteria must have values
    submitted_criteria = {s.criterion for s in payload.scores}
    missing = REQUIRED_CRITERIA - submitted_criteria
    if missing:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Missing criteria: {', '.join(missing)}",
        )

    # 2. Persist to panelist_scores table
    from app.models.score import PanelistScore

    for score in payload.scores:
        db_score = PanelistScore(
            session_id=payload.session_id,
            student_id=payload.student_id,
            panelist_id=payload.panelist_id,
            criterion=score.criterion,
            final_score=score.value,
            suggestion_score=score.suggestion_score,
            override_flag=score.suggestion_score is not None
            and score.value != score.suggestion_score,
            submitted_at=datetime.now(timezone.utc),
        )
        db.add(db_score)

    db.commit()

    # 3. Write audit log
    audit_logger = ScoreAuditLogger(db)
    audit_logger.log(
        session_id=payload.session_id,
        student_id=payload.student_id,
        panelist_id=payload.panelist_id,
        scores=payload.scores,
    )

    # 4. Persist raw criterion scores for Module 3 consolidation.
    try:
        consolidation_view = ScoreConsolidationEngine.consolidate_scores(
            db=db,
            session_id=payload.session_id,
            student_id=payload.student_id,
            panelist_id=payload.panelist_id,
            submitted_scores=payload.scores,
        )
        db.commit()
    except Exception as exc:
        db.rollback()
        logger.exception(
            "Score consolidation failed - session %s student %s panelist %s",
            payload.session_id,
            payload.student_id,
            payload.panelist_id,
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Score submission consolidation failed.",
        ) from exc

    # 5. Broadcast to connected Module 3 clients. Broadcast failures do not
    # invalidate the already saved score submission.
    try:
        anyio.from_thread.run(
            consolidation_websocket_emitter.emit_score_update,
            payload.session_id,
            consolidation_view,
        )
    except Exception:
        logger.exception(
            "Score consolidation broadcast failed - session %s student %s panelist %s",
            payload.session_id,
            payload.student_id,
            payload.panelist_id,
        )
        try:
            anyio.from_thread.run(
                consolidation_websocket_emitter.emit_submission_error,
                payload.session_id,
                payload.student_id,
                payload.panelist_id,
            )
        except Exception:
            logger.exception(
                "Failed to emit consolidation submission_error - session %s",
                payload.session_id,
            )

    logger.info(
        "Scores submitted - session %s student %s panelist %s",
        payload.session_id,
        payload.student_id,
        payload.panelist_id,
    )

    return ScoreSubmitResponse(
        success=True,
        message="Scores submitted successfully.",
        session_id=payload.session_id,
        student_id=payload.student_id,
        panelist_id=payload.panelist_id,
    )
