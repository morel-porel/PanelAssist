import logging
import re
import uuid
from pathlib import Path
from app.models.retrieval_log import RetrievalLog
from app.services.semantic_retrieval import SemanticRetrievalEngine
from app.schemas.documents import (
    DocumentStatusResponse,
    DocumentUploadResponse,
    ManualQueryRequest,
    ManualQueryResponse,
    QueryResultItem,
)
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

from app.api.deps import (
    authorize_session_access,
    document_access_gate,
    document_access_gate_query,
)
from app.db.base import SessionLocal, get_db
from app.models.document import StudentDocument
from app.models.student import Student
from app.services.document_indexing import (
    INDEX_STATUS_FAILED,
    INDEX_STATUS_PENDING,
    INDEX_STATUS_READY,
    MAX_UPLOAD_BYTES,
    SUPPORTED_UPLOAD_EXTENSIONS,
    DocumentIndexingService,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/documents", tags=["documents"])

UPLOAD_ROOT = Path("uploaded_documents")


def _safe_filename(filename: str) -> str:
    # Storage uses doc_id, so preserve a readable display name while removing
    # path components and control characters supplied by the client.
    name = filename.replace("\\", "/").rsplit("/", 1)[-1]
    name = re.sub(r"[\x00-\x1f\x7f]", "_", name).strip()
    return name[:255] or "document.pdf"


def _mark_document_failed(doc_id: str, reason: str) -> None:
    with SessionLocal() as db:
        document = db.get(StudentDocument, doc_id)
        if not document:
            return

        document.indexing_status = INDEX_STATUS_FAILED
        document.failure_reason = reason
        db.commit()


def _index_document_background(doc_id: str, file_path: str, session_id: str, original_filename: str) -> None:
    try:
        extension = Path(file_path).suffix.lower()

        with SessionLocal() as db:
            service = DocumentIndexingService(db)

            if extension == ".pdf":
                service.index_pdf(
                    pdf_path=file_path,
                    session_id=session_id,
                    doc_id=doc_id,
                    original_filename=original_filename,
                )
            elif extension == ".docx":
                service.index_docx(
                    docx_path=file_path,
                    session_id=session_id,
                    doc_id=doc_id,
                    original_filename=original_filename,
                )
            else:
                _mark_document_failed(
                    doc_id,
                    f"Unsupported file type '{extension}'. Only .pdf and .docx are supported.",
                )
    except Exception:
        logger.exception("Document indexing failed for doc_id=%s", doc_id)


def _assert_valid_file_signature(file_path: Path) -> None:
    extension = file_path.suffix.lower()

    with file_path.open("rb") as uploaded_file:
        header = uploaded_file.read(5)

    if extension == ".pdf":
        if header != b"%PDF-":
            file_path.unlink(missing_ok=True)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is not a valid PDF",
            )
    elif extension == ".docx":
        if header[:2] != b"PK":  # DOCX is a ZIP-based format
            file_path.unlink(missing_ok=True)
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Uploaded file is not a valid DOCX",
            )


def _public_indexing_status(indexing_status: str) -> str:
    if indexing_status == INDEX_STATUS_READY:
        return INDEX_STATUS_READY
    if indexing_status == INDEX_STATUS_FAILED:
        return INDEX_STATUS_FAILED
    return INDEX_STATUS_PENDING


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


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    session_id: str = Form(...),
    _access_context: dict = Depends(document_access_gate),
    db: DBSession = Depends(get_db),
) -> dict:
    original_filename = file.filename or ""
    extension = Path(original_filename).suffix.lower()

    if extension not in SUPPORTED_UPLOAD_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF and DOCX files are supported",
        )

    doc_id = str(uuid.uuid4())
    safe_filename = _safe_filename(original_filename)
    stored_filename = f"{doc_id}{extension}"
    stored_path = UPLOAD_ROOT / session_id / stored_filename

    await _save_upload(file, stored_path)
    _assert_valid_file_signature(stored_path)

    document = StudentDocument(
        doc_id=doc_id,
        session_id=session_id,
        original_filename=safe_filename,
        file_path=str(stored_path),
        indexing_status=INDEX_STATUS_PENDING,
    )
    db.add(document)
    db.commit()

    background_tasks.add_task(
        _index_document_background,
        doc_id,
        str(stored_path),
        session_id,
        safe_filename,
    )

    return {
        "doc_id": doc_id,
        "session_id": session_id,
        "original_filename": safe_filename,
        "indexing_status": INDEX_STATUS_PENDING,
        "chunks_indexed": 0,
    }


@router.get("/status", response_model=DocumentStatusResponse)
def document_status(
    session_id: str,
    _access_context: dict = Depends(document_access_gate_query),
    db: DBSession = Depends(get_db),
) -> dict:
    documents = (
        db.query(StudentDocument)
        .filter(
            StudentDocument.session_id == session_id,
        )
        .order_by(StudentDocument.uploaded_at.asc(), StudentDocument.doc_id.asc())
        .all()
    )

    if not documents:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No uploaded document found for this session",
        )

    newest_document = documents[-1]
    document_items = [
        {
            "doc_id": document.doc_id,
            "original_filename": document.original_filename,
            "indexing_status": _public_indexing_status(document.indexing_status),
            "failure_reason": document.failure_reason,
        }
        for document in documents
    ]
    return {
        "doc_id": newest_document.doc_id,
        "session_id": session_id,
        "indexing_status": _public_indexing_status(newest_document.indexing_status),
        "original_filename": newest_document.original_filename,
        "failure_reason": newest_document.failure_reason,
        "documents": document_items,
    }


@router.post("/query")
def manual_query(
    payload: ManualQueryRequest,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: DBSession = Depends(get_db),
) -> ManualQueryResponse:

    access = authorize_session_access(
        session_id=payload.session_id,
        credentials=credentials,
        db=db,
    )
    if access["role"] != "panelist":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Panelist access required",
        )

    student = db.query(Student).filter(
        Student.student_id == payload.student_id,
        Student.session_id == payload.session_id,
    ).first()
    if not student:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Student does not belong to this session",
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
            detail=(
                "No indexed document found for this session. Ensure the document has "
                "been uploaded and indexed before the session begins."
            ),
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
                source_filename=r.source_filename,
                section_label=r.section_label,
                page_number=r.page_number,
                passage_text=r.passage_text,
            )
            for r in results
        ],
        retrieval_latency_ms=latency_ms,
    )
