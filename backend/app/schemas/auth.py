# backend/app/schemas/auth.py
from pydantic import BaseModel, Field


class SessionLoginRequest(BaseModel):
    session_code: str
    password: str
    panelist_slot: int | None = Field(default=None, ge=0)
    panelist_key: str | None = Field(default=None, max_length=128)


class StudentInfo(BaseModel):
    student_id: str
    name: str
    defense_order: int


class SessionLoginResponse(BaseModel):
    jwt_token: str
    session_id: str
    panelist_id: str
    panelist_name: str
    rubric_config: dict | None
    student_list: list[StudentInfo]


class PanelistSlot(BaseModel):
    slot: int
    label: str


class SessionPanelistSlotsResponse(BaseModel):
    panelist_slots: list[PanelistSlot]
