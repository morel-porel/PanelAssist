import logging
import re
import uuid
from pathlib import Path
from app.models.retrieval_log import RetrievalLog
from app.services.semantic_retrieval import SemanticRetrievalEngine
from app.schemas.documents import ManualQueryRequest, ManualQueryResponse, QueryResultItem
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
bearer_scheme = HTTPBearer(auto_error=False)
from fastapi import (
    APIRouter,
    BackgroundTasks,
    Depends,
    File,
    Form,
    HTTPException,
    UploadFile,
    status,
)
from sqlalchemy.orm import Session as DBSession

from app.api.deps import document_access_gate, document_access_gate_query
from app.db.base import SessionLocal, get_db
from app.models.document import StudentDocument
from app.services.document_indexing import DocumentIndexingService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/documents", tags=["documents"])

ALLOWED_EXTENSIONS = {".pdf", ".docx"}
MAX_UPLOAD_BYTES = 50 * 1024 * 1024
UPLOAD_ROOT = Path("uploaded_documents")


def _safe_filename(filename: str) -> str:
    name = Path(filename).name
    return re.sub(r"[^A-Za-z0-9._-]", "_", name)


def _mark_document_failed(doc_id: str, reason: str) -> None:
    with SessionLocal() as db:
        document = db.get(StudentDocument, doc_id)
        if not document:
            return

        document.indexing_status = "failed"
        document.failure_reason = reason
        db.commit()


def _index_document_background(doc_id: str, file_path: str, session_id: str, student_id: str) -> None:
    try:
        if Path(file_path).suffix.lower() != ".pdf":
            _mark_document_failed(
                doc_id,
                "DOCX indexing is not implemented yet; upload a PDF for indexing.",
            )
            return

        with SessionLocal() as db:
            service = DocumentIndexingService(db)
            service.index_pdf(
                pdf_path=file_path,
                session_id=session_id,
                doc_id=doc_id,
                student_id=student_id,
            )
    except Exception:
        logger.exception("Document indexing failed for doc_id=%s", doc_id)


async def _save_upload(file: UploadFile, destination: Path) -> int:
    total_bytes = 0
    destination.parent.mkdir(parents=True, exist_ok=True)

    with destination.open("wb") as output_file:
        while True:
            chunk = await file.read(1024 * 1024)
            if not chunk:
                break

            total_bytes += len(chunk)
            if total_bytes > MAX_UPLOAD_BYTES:
                output_file.close()
                destination.unlink(missing_ok=True)
                raise HTTPException(
                    status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                    detail="File size exceeds 50 MB limit",
                )

            output_file.write(chunk)

    return total_bytes


@router.post("/upload")
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    session_id: str = Form(...),
    student_id: str = Form(...),
    _access_context: dict = Depends(document_access_gate),
    db: DBSession = Depends(get_db),
) -> dict:
    original_filename = file.filename or ""
    extension = Path(original_filename).suffix.lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only .pdf and .docx files are supported",
        )

    doc_id = str(uuid.uuid4())
    safe_filename = _safe_filename(original_filename)
    stored_filename = f"{doc_id}{extension}"
    stored_path = UPLOAD_ROOT / session_id / student_id / stored_filename

    await _save_upload(file, stored_path)

    document = StudentDocument(
        doc_id=doc_id,
        session_id=session_id,
        student_id=student_id,
        original_filename=safe_filename,
        file_path=str(stored_path),
        indexing_status="pending",
    )
    db.add(document)
    db.commit()

    background_tasks.add_task(
        _index_document_background,
        doc_id,
        str(stored_path),
        session_id,
        student_id,
    )

    return {
        "doc_id": doc_id,
        "indexing_status": "pending",
        "chunks_indexed": 0,
    }


@router.get("/status")
def document_status(
    session_id: str,
    student_id: str,
    _access_context: dict = Depends(document_access_gate_query),
    db: DBSession = Depends(get_db),
) -> dict:
    document = (
        db.query(StudentDocument)
        .filter(
            StudentDocument.session_id == session_id,
            StudentDocument.student_id == student_id,
        )
        .order_by(StudentDocument.uploaded_at.desc())
        .first()
    )

    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No uploaded document found for this session and student",
        )

    return {
        "session_id": session_id,
        "student_id": student_id,
        "indexing_status": document.indexing_status,
    }


@router.post("/query")
def manual_query(
    payload: ManualQueryRequest,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: DBSession = Depends(get_db),
) -> ManualQueryResponse:

    # 1. Validate JWT manually
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
        )
    try:
        from app.core.security import decode_session_jwt
        token_payload = decode_session_jwt(credentials.credentials)
    except Exception:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid bearer token",
        )

    token_session_id = token_payload.get("session_id")
    if token_session_id and token_session_id != payload.session_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Token does not grant access to this session",
        )

    # Validate that an indexed document exists for this session
    document = (
        db.query(StudentDocument)
        .filter(
            StudentDocument.session_id == payload.session_id,
            StudentDocument.indexing_status == "ready",
        )
        .first()
    )
    if not document:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="No indexed document found for this session. Ensure indexing has completed.",
        )

    # Run semantic retrieval
    engine = SemanticRetrievalEngine(db)
    try:
        results, latency_ms = engine.query(
            query_text=payload.query_text,
            session_id=payload.session_id,
        )
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(e),
        )

    # Write to retrieval_log
    log_entry = RetrievalLog(
        session_id=payload.session_id,
        student_id=payload.student_id,
        query_text=payload.query_text,
        trigger_type="manual",
        results_count=len(results),
        latency_ms=latency_ms,
    )
    db.add(log_entry)
    db.commit()

    return ManualQueryResponse(
        results=[
            QueryResultItem(
                rank=r.rank,
                section_label=r.section_label,
                page_number=r.page_number,
                passage_text=r.passage_text,
            )
            for r in results
        ],
        retrieval_latency_ms=latency_ms,
    )
