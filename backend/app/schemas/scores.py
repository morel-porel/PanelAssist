# backend/app/schemas/scores.py
from pydantic import BaseModel, Field


class ScoreItem(BaseModel):
    criterion: str
    value: float = Field(ge=1, le=5, allow_inf_nan=False)
    suggestion_score: float | None = Field(default=None, ge=1, le=5, allow_inf_nan=False)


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