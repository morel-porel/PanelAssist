# backend/app/models/rubric.py
import uuid
from sqlalchemy import Column, String, Boolean, TIMESTAMP, ForeignKey, func
from app.db.database import Base


class Rubric(Base):
    __tablename__ = "rubrics"

    rubric_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    is_template = Column(Boolean, default=False)
    session_id = Column(String, nullable=True)  
    created_by = Column(String, ForeignKey("users.user_id"), nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now(), nullable=False)