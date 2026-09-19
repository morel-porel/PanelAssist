# backend/app/models/session.py
import uuid
from sqlalchemy import (
    Column, String, Enum, Date, Time, TIMESTAMP, ForeignKey, func, Integer
)
from sqlalchemy.orm import relationship
from app.db.database import Base


class Session(Base):
    __tablename__ = "sessions"

    session_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    title = Column(String(255), nullable=False)
    session_code = Column(String(20), unique=True, nullable=False)
    password_hash = Column(String(255), nullable=False)
    defense_date = Column(Date, nullable=False)
    defense_time = Column(Time, nullable=True)   # nullable for MVP; Module 4 sets this
    status = Column(
        Enum("Pending", "Active", "Closed", name="session_status_enum"),
        default="Pending",
        nullable=False,
    )
    rubric_id = Column(String, ForeignKey("rubrics.rubric_id"), nullable=True)
    created_by = Column(String, ForeignKey("users.user_id"), nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now(), nullable=False)
    closed_at = Column(TIMESTAMP, nullable=True)

    panelists = relationship("SessionPanelist", back_populates="session")
    students = relationship("Student", back_populates="session")


class SessionPanelist(Base):
    __tablename__ = "session_panelists"

    session_id = Column(String, ForeignKey("sessions.session_id"), primary_key=True)
    panelist_id = Column(String, ForeignKey("users.user_id"), primary_key=True)
    assigned_at = Column(TIMESTAMP, server_default=func.now(), nullable=False)
    joined_at = Column(TIMESTAMP, nullable=True)
    credential_hash = Column(String(64), nullable=True)
    credential_version = Column(Integer, nullable=False, default=0, server_default="0")

    session = relationship("Session", back_populates="panelists")
    panelist = relationship("User")