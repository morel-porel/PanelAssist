# backend/app/schemas/scores.py
from pydantic import BaseModel


class ScoreEntry(BaseModel):
    criterion: str
    value: float
    suggestion_score: float | None = None
    override_flag: bool = False


class ScoreSubmitRequest(BaseModel):
    session_id: str
    student_id: str
    panelist_id: str
    scores: list[ScoreEntry]


class ScoreSubmitResponse(BaseModel):
    success: bool
    message: str
    session_id: str
    student_id: str
    panelist_id: str
