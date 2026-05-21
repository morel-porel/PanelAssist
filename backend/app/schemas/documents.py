# backend/app/schemas/documents.py
from pydantic import BaseModel


class ManualQueryRequest(BaseModel):
    session_id: str
    student_id: str | None = None
    query_text: str


class QueryResultItem(BaseModel):
    rank: int
    section_label: str | None
    page_number: int
    passage_text: str


class ManualQueryResponse(BaseModel):
    results: list[QueryResultItem]
    retrieval_latency_ms: int