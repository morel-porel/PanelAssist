# backend/app/schemas/consolidation.py
from datetime import datetime

from pydantic import BaseModel


class ConsolidatedScoreRead(BaseModel):
    consolidation_id: str
    session_id: str
    student_id: str
    panelist_id: str
    criterion: str
    final_score: float
    submitted_at: datetime


class ConsolidationPanelistScore(BaseModel):
    reason: str | None = None
    panelist_id: str
    final_score: float


class ConsolidationCriterionView(BaseModel):
    criterion: str
    scores: list[ConsolidationPanelistScore]


class ConsolidationView(BaseModel):
    session_id: str
    student_id: str
    criteria: list[ConsolidationCriterionView]
    submission_count: int
    total_panelists: int
