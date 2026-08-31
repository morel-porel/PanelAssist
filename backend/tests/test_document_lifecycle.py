import asyncio
import json
import sys
import tempfile
import unittest
from datetime import datetime, timedelta
from io import BytesIO
from pathlib import Path
from unittest.mock import Mock, patch

import numpy as np
from fastapi import BackgroundTasks, HTTPException, UploadFile
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.db.database import Base
from app.api.routes.documents import _safe_filename, document_status, manual_query, upload_document
from app.models.document import DocumentChunk, StudentDocument
from app.schemas.documents import ManualQueryRequest
from app.services.document_indexing import (
    DocumentIndexingService,
    ExtractedPage,
    INDEX_STATUS_FAILED,
    INDEX_STATUS_PENDING,
    INDEX_STATUS_READY,
    TextChunk,
)
from app.services.semantic_retrieval import SemanticRetrievalEngine


class FakeFaissIndex:
    def __init__(self, _dimensions):
        self.embeddings = None

    def add(self, embeddings):
        self.embeddings = embeddings


class FakeFaiss:
    IndexFlatIP = FakeFaissIndex

    @staticmethod
    def write_index(_index, _path):
        pass


class DocumentLifecycleTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://")
        Base.metadata.create_all(self.engine)
        self.db = sessionmaker(bind=self.engine)()
        self.temp_dir = tempfile.TemporaryDirectory()

    def tearDown(self):
        self.db.close()
        self.engine.dispose()
        self.temp_dir.cleanup()

    def test_two_uploads_create_independent_rows_and_paths(self):
        upload_root = Path(self.temp_dir.name) / "uploads"
        with patch("app.api.routes.documents.UPLOAD_ROOT", upload_root):
            first = asyncio.run(
                upload_document(
                    background_tasks=BackgroundTasks(),
                    file=UploadFile(filename="paper.pdf", file=BytesIO(b"%PDF-demo-a")),
                    session_id="session-1",
                    _access_context={"session_id": "session-1"},
                    db=self.db,
                )
            )
            second = asyncio.run(
                upload_document(
                    background_tasks=BackgroundTasks(),
                    file=UploadFile(filename="paper.pdf", file=BytesIO(b"%PDF-demo-b")),
                    session_id="session-1",
                    _access_context={"session_id": "session-1"},
                    db=self.db,
                )
            )

        documents = self.db.query(StudentDocument).order_by(StudentDocument.uploaded_at).all()
        self.assertEqual(len(documents), 2)
        self.assertNotEqual(first["doc_id"], second["doc_id"])
        self.assertNotEqual(documents[0].file_path, documents[1].file_path)
        self.assertEqual([document.original_filename for document in documents], ["paper.pdf", "paper.pdf"])
        self.assertTrue(all(document.indexing_status == INDEX_STATUS_PENDING for document in documents))

    def test_filename_is_readable_but_cannot_supply_a_storage_path(self):
        self.assertEqual(_safe_filename("../../Research Paper.pdf"), "Research Paper.pdf")
        self.assertEqual(_safe_filename(r"C:\\private\\Appendix.pdf"), "Appendix.pdf")

    def test_indexing_second_document_preserves_first_document(self):
        first_document = self._document("document-a", INDEX_STATUS_READY)
        self._chunk(first_document, "First document content")
        second_document = self._document("document-b", INDEX_STATUS_PENDING)
        self.db.commit()
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        with (
            patch.object(
                service,
                "extract_pdf_text",
                return_value=[ExtractedPage(page_number=1, text="Second document")],
            ),
            patch.object(
                service,
                "chunk_pages",
                return_value=[TextChunk("Second document", 1, None, 0)],
            ),
            patch.object(
                service,
                "rebuild_session_index",
                return_value=(Path("index"), Path("metadata")),
            ),
        ):
            result = service.index_pdf(
                pdf_path="document-b.pdf",
                session_id="session-1",
                doc_id=second_document.doc_id,
            )

        ready_documents = (
            self.db.query(StudentDocument)
            .filter(StudentDocument.indexing_status == INDEX_STATUS_READY)
            .all()
        )
        self.db.refresh(first_document)
        self.assertEqual(result.doc_id, second_document.doc_id)
        self.assertEqual(first_document.indexing_status, INDEX_STATUS_READY)
        self.assertEqual(
            [document.doc_id for document in ready_documents],
            ["document-a", "document-b"],
        )

    def test_pending_documents_can_become_ready_independently(self):
        older_document = self._document("document-a", INDEX_STATUS_PENDING)
        self._document("document-b", INDEX_STATUS_PENDING)
        self.db.commit()
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        transitioned = service._mark_ready_if_pending(older_document.doc_id)

        self.db.refresh(older_document)
        self.assertTrue(transitioned)
        self.assertEqual(older_document.indexing_status, INDEX_STATUS_READY)

    def test_status_returns_every_document_with_independent_state(self):
        ready = self._document("ready", INDEX_STATUS_READY)
        failed = self._document("failed", INDEX_STATUS_FAILED)
        ready.uploaded_at = datetime.utcnow() - timedelta(seconds=1)
        failed.uploaded_at = datetime.utcnow()
        failed.failure_reason = "Unreadable PDF"
        self.db.commit()

        result = document_status(
            session_id="session-1",
            _access_context={"session_id": "session-1"},
            db=self.db,
        )

        self.assertEqual(result["doc_id"], "failed")
        self.assertEqual(
            [(item["doc_id"], item["indexing_status"]) for item in result["documents"]],
            [("ready", "ready"), ("failed", "failed")],
        )
        self.assertNotIn("file_path", result)
        self.assertTrue(all("file_path" not in item for item in result["documents"]))

    def test_lexical_retrieval_spans_ready_documents_with_source_names(self):
        first = self._document("document-a", INDEX_STATUS_READY)
        second = self._document("document-b", INDEX_STATUS_READY)
        first.original_filename = "main-paper.pdf"
        second.original_filename = "appendix.pdf"
        self._chunk(first, "sharedphrase alpha-only")
        self._chunk(second, "sharedphrase beta-only")
        self.db.commit()
        engine = SemanticRetrievalEngine(self.db)

        mixed = engine._lexical_fallback(
            query_text="sharedphrase",
            session_id="session-1",
            seen_chunk_ids=set(),
            starting_rank=1,
            limit=3,
        )
        alpha = engine._lexical_fallback(
            query_text="alpha-only",
            session_id="session-1",
            seen_chunk_ids=set(),
            starting_rank=1,
            limit=3,
        )
        beta = engine._lexical_fallback(
            query_text="beta-only",
            session_id="session-1",
            seen_chunk_ids=set(),
            starting_rank=1,
            limit=3,
        )

        self.assertEqual({result.source_filename for result in mixed}, {"main-paper.pdf", "appendix.pdf"})
        self.assertEqual(alpha[0].source_filename, "main-paper.pdf")
        self.assertEqual(beta[0].source_filename, "appendix.pdf")

    def test_pending_and_failed_documents_are_excluded_from_published_index(self):
        ready_document = self._document("ready", INDEX_STATUS_READY)
        second_ready_document = self._document("second-ready", INDEX_STATUS_READY)
        pending_document = self._document("pending", INDEX_STATUS_PENDING)
        failed_document = self._document("failed", INDEX_STATUS_FAILED)
        self._chunk(ready_document, "ready content")
        self._chunk(second_ready_document, "second ready content")
        self._chunk(pending_document, "pending content")
        self._chunk(failed_document, "failed content")
        self.db.commit()
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        with (
            patch.object(
                service,
                "_embed_texts",
                return_value=np.array([[1.0, 0.0], [0.0, 1.0]], dtype="float32"),
            ) as embed_texts,
            patch.dict(sys.modules, {"faiss": FakeFaiss}),
        ):
            _, metadata_path = service.rebuild_session_index("session-1")

        self.assertEqual(
            set(embed_texts.call_args.args[0]),
            {"ready content", "second ready content"},
        )
        metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
        self.assertEqual(
            {item["doc_id"] for item in metadata},
            {"ready", "second-ready"},
        )
        self.assertTrue(all(item["source_filename"].endswith(".pdf") for item in metadata))

    def test_failed_second_index_does_not_change_ready_first_document(self):
        first = self._document("document-a", INDEX_STATUS_READY)
        first_chunk = self._chunk(first, "Existing retrievable content")
        second = self._document("document-b", INDEX_STATUS_PENDING)
        self.db.commit()
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        with patch.object(service, "extract_pdf_text", side_effect=ValueError("Unreadable PDF")):
            with self.assertRaisesRegex(ValueError, "Unreadable PDF"):
                service.index_pdf(
                    pdf_path="document-b.pdf",
                    session_id="session-1",
                    doc_id=second.doc_id,
                )

        self.db.refresh(first)
        self.db.refresh(second)
        self.assertEqual(first.indexing_status, INDEX_STATUS_READY)
        self.assertEqual(second.indexing_status, INDEX_STATUS_FAILED)
        self.assertEqual(self.db.get(DocumentChunk, first_chunk.chunk_id).text, "Existing retrievable content")

    def test_vector_results_skip_non_ready_or_wrong_session_chunks(self):
        ready_document = self._document("ready", INDEX_STATUS_READY)
        pending_document = self._document("pending", INDEX_STATUS_PENDING)
        failed_document = self._document("failed", INDEX_STATUS_FAILED)
        other_session_document = StudentDocument(
            doc_id="other-session",
            session_id="session-2",
            original_filename="other.pdf",
            file_path="other.pdf",
            indexing_status=INDEX_STATUS_READY,
        )
        self.db.add(other_session_document)
        self.db.flush()
        ready_chunk = self._chunk(ready_document, "ready content")
        pending_chunk = self._chunk(pending_document, "pending content")
        failed_chunk = self._chunk(failed_document, "failed content")
        other_chunk = self._chunk(other_session_document, "other content")
        self.db.commit()

        index_dir = Path(self.temp_dir.name) / "session-1"
        index_dir.mkdir()
        (index_dir / "document_chunks.index").write_bytes(b"index")
        (index_dir / "document_chunks.json").write_text(
            json.dumps(
                [
                    {"chunk_id": pending_chunk.chunk_id},
                    {"chunk_id": failed_chunk.chunk_id},
                    {"chunk_id": other_chunk.chunk_id},
                    {"chunk_id": ready_chunk.chunk_id},
                    {"chunk_id": "missing"},
                ]
            ),
            encoding="utf-8",
        )
        fake_index = Mock()
        fake_index.search.return_value = (
            np.array([[0.9, 0.8, 0.7, 0.6, 0.5]], dtype="float32"),
            np.array([[0, 1, 2, 3, 4]]),
        )
        engine = SemanticRetrievalEngine(self.db)
        engine._embedding_model = Mock()
        engine._embedding_model.encode.return_value = np.array([[1.0, 0.0]], dtype="float32")

        with (
            patch("app.services.semantic_retrieval.FAISS_INDEX_ROOT", Path(self.temp_dir.name)),
            patch.dict(sys.modules, {"faiss": Mock(read_index=Mock(return_value=fake_index))}),
            patch.object(engine, "_lexical_fallback", return_value=[]),
        ):
            results, _ = engine.query("content", "session-1")

        self.assertEqual([result.passage_text for result in results], ["ready content"])
        self.assertEqual([result.rank for result in results], [1])

    def test_manual_query_rejects_session_without_a_ready_document(self):
        self._document("pending", INDEX_STATUS_PENDING)
        self._document("failed", INDEX_STATUS_FAILED)
        self.db.commit()
        credentials = Mock(scheme="Bearer", credentials="token")

        from app.models.student import Student
        self.db.add(Student(student_id="student-1", session_id="session-1", name="Student", defense_order=1))
        self.db.commit()

        with patch(
            "app.api.routes.documents.authorize_session_access",
            return_value={"role": "panelist", "user_id": "panelist-1"},
        ):
            with self.assertRaisesRegex(HTTPException, "No indexed document found") as error:
                manual_query(
                    payload=ManualQueryRequest(session_id="session-1", student_id="student-1", query_text="test"),
                    credentials=credentials,
                    db=self.db,
                )

        self.assertEqual(error.exception.status_code, 422)

    def _document(self, doc_id, indexing_status):
        document = StudentDocument(
            doc_id=doc_id,
            session_id="session-1",
            original_filename=f"{doc_id}.pdf",
            file_path=f"{doc_id}.pdf",
            indexing_status=indexing_status,
        )
        self.db.add(document)
        self.db.flush()
        return document

    def _chunk(self, document, text):
        chunk = DocumentChunk(
            doc_id=document.doc_id,
            text=text,
            page_number=1,
            chunk_sequence=0,
        )
        self.db.add(chunk)
        self.db.flush()
        return chunk


if __name__ == "__main__":
    unittest.main()
