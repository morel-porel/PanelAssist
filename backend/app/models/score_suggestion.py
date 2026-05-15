import uuid
from datetime import datetime

from sqlalchemy import Boolean, Column, DateTime, Float, ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import UUID

from app.db.database import Base


class ScoreSuggestion(Base):
    __tablename__ = "score_suggestions"

    suggestion_id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    session_id = Column(UUID(as_uuid=True), ForeignKey("sessions.session_id"), nullable=False)
    student_id = Column(UUID(as_uuid=True), ForeignKey("students.student_id"), nullable=False)
    panelist_id = Column(UUID(as_uuid=True), ForeignKey("users.user_id"), nullable=False)
    criterion_id = Column(String, nullable=False)
    criterion_name = Column(String(100), nullable=False)
    score = Column(Float, nullable=True)
    is_insufficient = Column(Boolean, nullable=False, default=False)
    transcript_snapshot = Column(Text, nullable=False)
    generated_at = Column(DateTime, nullable=False, default=datetime.utcnow)
