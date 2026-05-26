# backend/app/schemas/auth.py
from pydantic import BaseModel, Field


class SessionLoginRequest(BaseModel):
    session_code: str
    password: str
    panelist_slot: int = Field(ge=0)


class StudentInfo(BaseModel):
    student_id: str
    name: str
    defense_order: int


class SessionLoginResponse(BaseModel):
    jwt_token: str
    session_id: str
    panelist_id: str
    rubric_config: dict | None
    student_list: list[StudentInfo]
