# backend/app/models/transcript.py

import uuid
from sqlalchemy import Column, String, Integer, Text, TIMESTAMP, func
from app.db.database import Base


class TranscriptSegment(Base):
    __tablename__ = "transcript_segments"

    segment_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, nullable=False)
    student_id = Column(String, nullable=True)
    text = Column(Text, nullable=False)
    sequence_number = Column(Integer, nullable=False)
    captured_at = Column(TIMESTAMP, server_default=func.now(), nullable=False)