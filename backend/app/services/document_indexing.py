import json
import re
import uuid
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path

import numpy as np
from sqlalchemy.orm import Session as DBSession

from app.models.document import DocumentChunk, StudentDocument


CHUNK_SIZE_TOKENS = 300
CHUNK_OVERLAP_TOKENS = 50
EMBEDDING_MODEL_NAME = "all-MiniLM-L6-v2"
INDEX_STATUS_PENDING = "pending"
INDEX_STATUS_READY = "ready"
INDEX_STATUS_FAILED = "failed"
SUPPORTED_UPLOAD_EXTENSIONS = {".pdf", ".docx"} #added ".docx"
MAX_UPLOAD_BYTES = 50 * 1024 * 1024


@dataclass(frozen=True)
class ExtractedPage:
    page_number: int
    text: str


@dataclass(frozen=True)
class TextChunk:
    text: str
    page_number: int
    section_label: str | None
    chunk_sequence: int


@dataclass(frozen=True)
class DocumentIndexingResult:
    doc_id: str
    chunks_indexed: int
    faiss_index_path: Path
    faiss_metadata_path: Path
    indexing_status: str


class DocumentIndexingService:
    def __init__(
        self,
        db: DBSession,
        *,
        index_root: Path | str = "faiss_indexes",
        embedding_model_name: str = EMBEDDING_MODEL_NAME,
    ) -> None:
        self.db = db
        self.index_root = Path(index_root)
        self.embedding_model_name = embedding_model_name
        self._embedding_model = None

    def index_pdf(
        self,
        *,
        pdf_path: Path | str,
        session_id: str,
        doc_id: str | None = None,
        student_id: str | None = None,
        original_filename: str | None = None,
    ) -> DocumentIndexingResult | None:
        pdf_path = Path(pdf_path)
        document = self._get_or_create_document(
            pdf_path=pdf_path,
            session_id=session_id,
            doc_id=doc_id,
            student_id=student_id,
            original_filename=original_filename,
        )

        if document.indexing_status != INDEX_STATUS_PENDING:
            return None

        try:
            pages = self.extract_pdf_text(pdf_path)

            if not self._is_pending(document.doc_id):
                return None
            chunks = self.chunk_pages(pages)

            if not self._is_pending(document.doc_id):
                return None
            self._replace_document_chunks(document.doc_id, chunks)
            self.db.commit()

            if not self._mark_ready_if_pending(document.doc_id):
                return None
            faiss_index_path, faiss_metadata_path = self.rebuild_session_index(
                session_id
            )

            document = self.db.get(StudentDocument, document.doc_id)
            if not document or document.indexing_status != INDEX_STATUS_READY:
                return None

            return DocumentIndexingResult(
                doc_id=document.doc_id,
                chunks_indexed=len(chunks),
                faiss_index_path=faiss_index_path,
                faiss_metadata_path=faiss_metadata_path,
                indexing_status=document.indexing_status,
            )
        except Exception as error:
            self.db.rollback()
            document = self.db.get(StudentDocument, document.doc_id)
            if document:
                document.indexing_status = INDEX_STATUS_FAILED
                document.failure_reason = str(error)
                self.db.commit()
            raise
    
    def index_docx(
        self,
        *,
        docx_path: Path | str,
        session_id: str,
        doc_id: str | None = None,
        student_id: str | None = None,
        original_filename: str | None = None,
    ) -> DocumentIndexingResult | None:
        docx_path = Path(docx_path)
        document = self._get_or_create_document(
            pdf_path=docx_path,  # reused helper — param name is generic (Path), works fine for docx too
            session_id=session_id,
            doc_id=doc_id,
            student_id=student_id,
            original_filename=original_filename,
        )

        if document.indexing_status != INDEX_STATUS_PENDING:
            return None

        try:
            pages = self.extract_docx_text(docx_path)

            if not self._is_pending(document.doc_id):
                return None
            chunks = self.chunk_pages(pages)

            if not self._is_pending(document.doc_id):
                return None
            self._replace_document_chunks(document.doc_id, chunks)
            self.db.commit()

            if not self._mark_ready_if_pending(document.doc_id):
                return None
            faiss_index_path, faiss_metadata_path = self.rebuild_session_index(
                session_id
            )

            document = self.db.get(StudentDocument, document.doc_id)
            if not document or document.indexing_status != INDEX_STATUS_READY:
                return None

            return DocumentIndexingResult(
                doc_id=document.doc_id,
                chunks_indexed=len(chunks),
                faiss_index_path=faiss_index_path,
                faiss_metadata_path=faiss_metadata_path,
                indexing_status=document.indexing_status,
            )
        except Exception as error:
            self.db.rollback()
            document = self.db.get(StudentDocument, document.doc_id)
            if document:
                document.indexing_status = INDEX_STATUS_FAILED
                document.failure_reason = str(error)
                self.db.commit()
            raise
            
    def extract_pdf_text(self, pdf_path: Path) -> list[ExtractedPage]:
        if pdf_path.suffix.lower() != ".pdf":
            raise ValueError(f"Expected a .pdf file, got {pdf_path}")

        try:
            import fitz
        except ImportError as error:
            raise RuntimeError(
                "PyMuPDF is required for PDF extraction. Install dependency: PyMuPDF"
            ) from error

        pages: list[ExtractedPage] = []
        with fitz.open(pdf_path) as document:
            for page_index, page in enumerate(document, start=1):
                text = page.get_text("text").strip()
                if text:
                    pages.append(ExtractedPage(page_number=page_index, text=text))

        if not pages:
            raise ValueError(f"No extractable text found in {pdf_path}")

        return pages

    def extract_docx_text(self, docx_path: Path) -> list[ExtractedPage]:
        if docx_path.suffix.lower() != ".docx":
            raise ValueError(f"Expected a .docx file, got {docx_path}")

        try:
            import docx
        except ImportError as error:
            raise RuntimeError(
                "python-docx is required for DOCX extraction. Install dependency: python-docx"
            ) from error

        try:
            document = docx.Document(docx_path)
        except Exception as error:
            raise ValueError(f"Could not read DOCX file {docx_path}: {error}") from error

        pages: list[ExtractedPage] = []
        current_section_lines: list[str] = []
        pseudo_page_number = 1

        def flush_section():
            nonlocal pseudo_page_number
            text = "\n".join(current_section_lines).strip()
            if text:
                pages.append(ExtractedPage(page_number=pseudo_page_number, text=text))
                pseudo_page_number += 1

        for paragraph in document.paragraphs:
            text = paragraph.text.strip()
            if not text:
                continue

            is_heading = paragraph.style is not None and paragraph.style.name.lower().startswith("heading")

            if is_heading and current_section_lines:
                flush_section()
                current_section_lines = [text]
            else:
                current_section_lines.append(text)

        flush_section()

        if not pages:
            raise ValueError(f"No extractable text found in {docx_path}")

        return pages

    def chunk_pages(self, pages: list[ExtractedPage]) -> list[TextChunk]:
        chunks: list[TextChunk] = []
        sequence = 0

        for page in pages:
            tokens = self._tokenize(page.text)
            if not tokens:
                continue

            page_section_label = self._infer_section_label(page.text)
            step_size = max(CHUNK_SIZE_TOKENS - CHUNK_OVERLAP_TOKENS, 1)
            start = 0

            while start < len(tokens):
                chunk_tokens = tokens[start : start + CHUNK_SIZE_TOKENS]
                chunk_text = " ".join(chunk_tokens).strip()
                if chunk_text:
                    chunks.append(
                        TextChunk(
                            text=chunk_text,
                            page_number=page.page_number,
                            section_label=(
                                self._infer_section_label(chunk_text)
                                or page_section_label
                            ),
                            chunk_sequence=sequence,
                        )
                    )
                    sequence += 1

                if start + CHUNK_SIZE_TOKENS >= len(tokens):
                    break
                start += step_size

        if not chunks:
            raise ValueError("No text chunks were produced from extracted PDF text")

        return chunks

    def rebuild_session_index(self, session_id: str) -> tuple[Path, Path]:
        chunk_rows = (
            self.db.query(DocumentChunk)
            .join(StudentDocument, DocumentChunk.doc_id == StudentDocument.doc_id)
            .filter(
                StudentDocument.session_id == session_id,
                StudentDocument.indexing_status == INDEX_STATUS_READY,
            )
            .order_by(StudentDocument.doc_id, DocumentChunk.chunk_sequence)
            .all()
        )

        if not chunk_rows:
            raise ValueError(f"No chunks available for session_id={session_id}")

        embeddings = self._embed_texts([chunk.text for chunk in chunk_rows])

        try:
            import faiss
        except ImportError as error:
            raise RuntimeError(
                "faiss-cpu is required for vector indexing. Install dependency: faiss-cpu"
            ) from error

        index = faiss.IndexFlatIP(embeddings.shape[1])
        index.add(embeddings)

        session_index_dir = self.index_root / session_id
        session_index_dir.mkdir(parents=True, exist_ok=True)
        faiss_index_path = session_index_dir / "document_chunks.index"
        faiss_metadata_path = session_index_dir / "document_chunks.json"

        faiss.write_index(index, str(faiss_index_path))
        faiss_metadata_path.write_text(
            json.dumps(
                [
                    {
                        "faiss_id": index_position,
                        "doc_id": chunk.doc_id,
                        "chunk_id": chunk.chunk_id,
                        "source_filename": chunk.document.original_filename,
                        "page_number": chunk.page_number,
                        "chunk_sequence": chunk.chunk_sequence,
                        "section_label": chunk.section_label,
                    }
                    for index_position, chunk in enumerate(chunk_rows)
                ],
                indent=2,
            ),
            encoding="utf-8",
        )

        return faiss_index_path, faiss_metadata_path

    def _get_or_create_document(
        self,
        *,
        pdf_path: Path,
        session_id: str,
        doc_id: str | None,
        student_id: str | None,
        original_filename: str | None,
    ) -> StudentDocument:
        document = self.db.get(StudentDocument, doc_id) if doc_id else None

        if document:
            return document

        document = StudentDocument(
            doc_id=doc_id or str(uuid.uuid4()),
            session_id=session_id,
            student_id=student_id,
            original_filename=original_filename or pdf_path.name,
            file_path=str(pdf_path),
            indexing_status=INDEX_STATUS_PENDING,
        )
        self.db.add(document)
        self.db.commit()
        return document

    def _is_pending(self, doc_id: str) -> bool:
        document = self.db.get(StudentDocument, doc_id)
        return bool(document and document.indexing_status == INDEX_STATUS_PENDING)

    def _mark_ready_if_pending(self, doc_id: str) -> bool:
        document = self.db.get(StudentDocument, doc_id)
        if not document or document.indexing_status != INDEX_STATUS_PENDING:
            return False

        updated_rows = (
            self.db.query(StudentDocument)
            .filter(
                StudentDocument.doc_id == doc_id,
                StudentDocument.indexing_status == INDEX_STATUS_PENDING,
            )
            .update(
                {
                    StudentDocument.indexing_status: INDEX_STATUS_READY,
                    StudentDocument.failure_reason: None,
                    StudentDocument.indexed_at: datetime.utcnow(),
                },
                synchronize_session=False,
            )
        )
        self.db.commit()
        return updated_rows == 1

    def _replace_document_chunks(self, doc_id: str, chunks: list[TextChunk]) -> None:
        self.db.query(DocumentChunk).filter(DocumentChunk.doc_id == doc_id).delete()
        self.db.flush()

        for chunk in chunks:
            self.db.add(
                DocumentChunk(
                    doc_id=doc_id,
                    text=chunk.text,
                    section_label=chunk.section_label,
                    page_number=chunk.page_number,
                    chunk_sequence=chunk.chunk_sequence,
                )
            )

    def _embed_texts(self, texts: list[str]) -> np.ndarray:
        model = self._get_embedding_model()
        embeddings = model.encode(
            texts,
            batch_size=32,
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=False,
        )
        return np.asarray(embeddings, dtype="float32")

    def _get_embedding_model(self):
        if self._embedding_model is not None:
            return self._embedding_model

        try:
            from sentence_transformers import SentenceTransformer
        except ImportError as error:
            raise RuntimeError(
                "sentence-transformers is required for local embeddings."
            ) from error

        self._embedding_model = SentenceTransformer(self.embedding_model_name)
        return self._embedding_model

    @staticmethod
    def _tokenize(text: str) -> list[str]:
        return re.findall(r"\S+", text)

    @staticmethod
    def _infer_section_label(text: str) -> str | None:
        for raw_line in text.splitlines():
            line = raw_line.strip()
            if not line:
                continue

            words = line.split()
            if len(words) > 12:
                continue

            is_header_like = (
                line.isupper()
                or re.match(r"^\d+(\.\d+)*\s+[A-Z]", line) is not None
                or (line[:1].isupper() and not line.endswith((".", ",", ";", ":")))
            )
            if is_header_like:
                return line[:255]

        return None
