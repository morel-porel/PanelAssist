# backend/app/schemas/admin.py
from datetime import date, time
from pydantic import BaseModel


class AdminLoginRequest(BaseModel):
    user_id: str
    password: str


class AdminLoginResponse(BaseModel):
    jwt_token: str
    user_id: str
    name: str
    role: str


class SessionCreateRequest(BaseModel):
    title: str
    defense_date: date
    defense_time: time | None = None
    session_code: str
    password: str  # session join password for panelists, not the admin's password
    rubric_id: str | None = None
    panelist_ids: list[str] = []
    student_names: list[str] = []


class SessionCreateResponse(BaseModel):
    session_id: str
    session_code: str
    title: str
    status: str