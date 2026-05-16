# backend/app/schemas/scores.py
from pydantic import BaseModel


class ScoreItem(BaseModel):
    criterion: str
    value: float
    suggestion_score: float | None = None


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
