# backend/app/api/routes/scores.py
import json
import uuid
import logging
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.models.panelist_score import PanelistScore
from app.models.score_audit_log import ScoreAuditLog
from app.schemas.scores import ScoreSubmitRequest, ScoreSubmitResponse

router = APIRouter(prefix="/api/scores", tags=["scores"])


@router.post("/submit", response_model=ScoreSubmitResponse)
def submit_scores(payload: ScoreSubmitRequest, db: DBSession = Depends(get_db)):
    """
    POST /api/scores/submit

    Persists final panelist scores for a student.
    Validates all criteria have values (backend guard — the frontend also enforces this).
    Writes an audit log entry (NFR-S5).
    Returns confirmation within ≤2 seconds (NFR-R3).
    """

    if not payload.scores:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="scores list must not be empty",
        )

    submitted_at = datetime.now(timezone.utc)

    # Persist one PanelistScore row per criterion.
    for score_entry in payload.scores:
        row = PanelistScore(
            score_id=str(uuid.uuid4()),
            session_id=payload.session_id,
            student_id=payload.student_id,
            panelist_id=payload.panelist_id,
            criterion=score_entry.criterion,
            final_score=score_entry.value,
            suggestion_score=score_entry.suggestion_score,
            override_flag=score_entry.override_flag,
            submitted_at=submitted_at,
        )
        db.add(row)

    # Write a single audit log entry for the whole submission (NFR-S5).
    audit = ScoreAuditLog(
        log_id=str(uuid.uuid4()),
        session_id=payload.session_id,
        student_id=payload.student_id,
        panelist_id=payload.panelist_id,
        action="SCORE_SUBMITTED",
        payload_json=json.dumps(payload.model_dump()),
        logged_at=submitted_at,
    )
    db.add(audit)

    db.commit()

    return ScoreSubmitResponse(
        success=True,
        message=f"Scores recorded for student {payload.student_id}.",
        session_id=payload.session_id,
        student_id=payload.student_id,
        panelist_id=payload.panelist_id,
    )
