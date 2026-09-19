# backend/app/api/routes/scores.py
import logging
from datetime import datetime, timezone
from uuid import uuid4

import anyio
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.api.deps import authorize_session_access, bearer_scheme
from app.models.student import Student
from app.schemas.scores import ScoreSubmitRequest, ScoreSubmitResponse
from app.services.score_audit_logger import ScoreAuditLogger
from app.services.score_consolidation import ScoreConsolidationEngine
from app.services.session_repository import SessionRepository
from app.websockets.consolidation_emitter import consolidation_websocket_emitter

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/scores", tags=["scores"])


@router.post("/submit", response_model=ScoreSubmitResponse)
def submit_scores(
    payload: ScoreSubmitRequest,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: DBSession = Depends(get_db),
):

    # 1. Server-side validation - all of the session rubric's criteria must have values.
    session_repo = SessionRepository(db)
    session = session_repo.find_by_id(payload.session_id)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Session not found",
        )

    access = authorize_session_access(
        session_id=payload.session_id,
        credentials=credentials,
        db=db,
    )
    if access["role"] != "panelist" or access["user_id"] != payload.panelist_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Panelist identity does not match the authenticated user",
        )
    if session.status != "Active":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Scores can only be submitted while the session is Active",
        )

    student = db.query(Student).filter(
        Student.student_id == payload.student_id,
        Student.session_id == payload.session_id,
    ).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Student does not belong to this session",
        )

    rubric_config = session_repo.resolve_rubric_config(session.rubric_id)
    if rubric_config is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Attached rubric could not be loaded",
        )

    required_criteria = {
        criterion["criterion_name"]
        for criterion in session_repo.criteria_from_rubric_config(rubric_config)
    }

    if not session_repo.is_rubric_usable(rubric_config):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Attached rubric must contain valid, non-empty criteria",
        )

    submitted_criteria = {s.criterion for s in payload.scores}
    missing = required_criteria - submitted_criteria
    if missing:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Missing criteria: {', '.join(missing)}",
        )

    unknown = submitted_criteria - required_criteria
    if unknown or len(submitted_criteria) != len(payload.scores):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Scores must contain each rubric criterion exactly once; unknown criteria are not allowed",
        )

    # 2. Persist to panelist_scores table
    from app.models.score import PanelistScore

    source_score_ids = {}
    for score in payload.scores:
        db_score = PanelistScore(
            score_id=str(uuid4()),
            session_id=payload.session_id,
            student_id=payload.student_id,
            panelist_id=payload.panelist_id,
            criterion=score.criterion,
            final_score=score.value,
            reason=score.reason,
            suggestion_score=score.suggestion_score,
            override_flag=score.suggestion_score is not None
            and score.value != score.suggestion_score,
            submitted_at=datetime.now(timezone.utc),
        )
        db.add(db_score)
        source_score_ids[score.criterion] = db_score.score_id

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
            source_score_ids=source_score_ids,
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
