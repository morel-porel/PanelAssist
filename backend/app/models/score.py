# backend/app/models/score.py
import uuid
from sqlalchemy import Column, String, Boolean, TIMESTAMP, Float
from app.db.database import Base


class PanelistScore(Base):
    __tablename__ = "panelist_scores"

    score_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, nullable=False)
    student_id = Column(String, nullable=False)
    panelist_id = Column(String, nullable=False)
    criterion = Column(String(100), nullable=False)
    final_score = Column(Float, nullable=False)
    reason = Column(String(1000), nullable=True)
    suggestion_score = Column(Float, nullable=True)
    override_flag = Column(Boolean, default=False)
    submitted_at = Column(TIMESTAMP, nullable=False)


class ScoreAuditLog(Base):
    __tablename__ = "score_audit_log"

    log_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, nullable=False)
    student_id = Column(String, nullable=False)
    panelist_id = Column(String, nullable=False)
    action = Column(String(50), nullable=False)
    payload_json = Column(String, nullable=False)
    logged_at = Column(TIMESTAMP, nullable=False)
