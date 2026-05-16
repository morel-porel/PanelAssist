# backend/app/models/score_audit_log.py
import uuid
from datetime import datetime

from sqlalchemy import Column, String, Text, TIMESTAMP

from app.db.database import Base


class ScoreAuditLog(Base):
    """
    Audit trail for every score submission (NFR-S5).
    Matches the score_audit_log table from the SDD (Section 1.4 Data Design).
    """
    __tablename__ = "score_audit_log"

    log_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, nullable=False)
    student_id = Column(String, nullable=False)
    panelist_id = Column(String, nullable=False)
    action = Column(String(50), nullable=False)   # e.g. 'SCORE_SUBMITTED'
    payload_json = Column(Text, nullable=False)   # Full score payload as JSON
    logged_at = Column(TIMESTAMP, nullable=False, default=datetime.utcnow)
