# backend/app/schemas/documents.py
from pydantic import BaseModel


class ManualQueryRequest(BaseModel):
    session_id: str
    student_id: str
    query_text: str


class QueryResultItem(BaseModel):
    rank: int
    source_filename: str
    section_label: str | None
    page_number: int
    passage_text: str


class DocumentUploadResponse(BaseModel):
    doc_id: str
    session_id: str
    original_filename: str
    indexing_status: str
    chunks_indexed: int


class DocumentStatusResponse(BaseModel):
    doc_id: str
    session_id: str
    original_filename: str
    indexing_status: str
    failure_reason: str | None


class ManualQueryResponse(BaseModel):
    results: list[QueryResultItem]
    retrieval_latency_ms: int
