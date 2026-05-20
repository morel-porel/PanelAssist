import logging
import re
import uuid
from pathlib import Path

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

from app.api.deps import document_access_gate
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
    }
