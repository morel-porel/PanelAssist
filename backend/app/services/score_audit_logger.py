# backend/app/services/score_audit_logger.py
import json
from datetime import datetime, timezone

from sqlalchemy.orm import Session as DBSession

from app.models.score import ScoreAuditLog


class ScoreAuditLogger:
    def __init__(self, db: DBSession):
        self.db = db

    def log(self, session_id: str, student_id: str, panelist_id: str, scores: list):
        payload = [
            {"criterion": s.criterion, "value": s.value}
            for s in scores
        ]
        log_entry = ScoreAuditLog(
            session_id=session_id,
            student_id=student_id,
            panelist_id=panelist_id,
            action="SCORE_SUBMITTED",
            payload_json=json.dumps(payload),
            logged_at=datetime.now(timezone.utc),
        )
        self.db.add(log_entry)
        self.db.commit()