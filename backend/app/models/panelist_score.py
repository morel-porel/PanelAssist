# backend/app/models/panelist_score.py
import uuid
from datetime import datetime

from sqlalchemy import Boolean, Column, Float, ForeignKey, String, TIMESTAMP

from app.db.database import Base


class PanelistScore(Base):
    """
    Stores the final panelist score for each rubric criterion per student per session.
    Matches the panelist_scores table from the SDD (Section 1.4 Data Design).
    """
    __tablename__ = "panelist_scores"

    score_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, ForeignKey("sessions.session_id"), nullable=False)
    student_id = Column(String, ForeignKey("students.student_id"), nullable=False)
    panelist_id = Column(String, ForeignKey("users.user_id"), nullable=False)
    criterion = Column(String(100), nullable=False)
    final_score = Column(Float, nullable=False)
    suggestion_score = Column(Float, nullable=True)
    override_flag = Column(Boolean, default=False, nullable=False)
    submitted_at = Column(TIMESTAMP, nullable=False, default=datetime.utcnow)
