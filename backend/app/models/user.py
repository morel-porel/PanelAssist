# backend/app/models/user.py
import uuid
from sqlalchemy import Column, String, Enum, TIMESTAMP, func
from app.db.database import Base


class User(Base):
    __tablename__ = "users"

    user_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    role = Column(
        Enum("panelist", "session_admin", "teacher", name="user_role_enum"),
        nullable=False,
    )
    password_hash = Column(String(255), nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now(), nullable=False)