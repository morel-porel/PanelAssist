from pydantic import BaseModel


class ScoreSuggestion(BaseModel):
    criterion_id: str
    criterion_name: str
    score: float | None
    is_insufficient: bool
