# backend/app/models/student.py
import uuid
from sqlalchemy import Column, String, Integer, ForeignKey
from sqlalchemy.orm import relationship
from app.db.database import Base


class Student(Base):
    __tablename__ = "students"

    student_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, ForeignKey("sessions.session_id"), nullable=False)
    name = Column(String(255), nullable=False)
    defense_order = Column(Integer, nullable=False)

    session = relationship("Session", back_populates="students")