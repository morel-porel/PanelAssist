# backend/app/models/retrieval_log.py
import uuid
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime
from app.db.database import Base


class RetrievalLog(Base):
    __tablename__ = "retrieval_log"

    log_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, nullable=False, index=True)
    student_id = Column(String, nullable=True)
    query_text = Column(Text, nullable=False)
    trigger_type = Column(String(20), nullable=False)  # 'manual' or 'auto'
    results_count = Column(Integer, nullable=False, default=0)
    latency_ms = Column(Integer, nullable=True)
    queried_at = Column(DateTime, nullable=False, default=datetime.utcnow)