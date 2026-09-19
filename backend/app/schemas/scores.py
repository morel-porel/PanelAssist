# backend/app/schemas/scores.py
from pydantic import BaseModel, Field, field_validator


class ScoreItem(BaseModel):
    criterion: str
    value: float = Field(ge=1, le=5, allow_inf_nan=False)
    suggestion_score: float | None = Field(default=None, ge=1, le=5, allow_inf_nan=False)
    reason: str | None = Field(default=None, max_length=1000)

    @field_validator("reason", mode="before")
    @classmethod
    def normalize_reason(cls, value):
        return (value.strip() or None) if isinstance(value, str) else value


class ScoreSubmitRequest(BaseModel):
    session_id: str
    student_id: str
    panelist_id: str
    scores: list[ScoreItem]


class ScoreSubmitResponse(BaseModel):
    success: bool
    message: str
    session_id: str
    student_id: str
    panelist_id: str
