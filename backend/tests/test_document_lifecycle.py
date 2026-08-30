import json
import sys
import tempfile
import unittest
from datetime import datetime, timedelta
from pathlib import Path
from unittest.mock import Mock, patch

import numpy as np
from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.db.database import Base
from app.api.routes.documents import _reject_superseded_session_documents
from app.api.routes.documents import manual_query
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

    def test_delayed_superseded_task_does_not_resurrect_document(self):
        document = self._document("document-a", INDEX_STATUS_PENDING)
        replacement = self._document("document-b", INDEX_STATUS_PENDING)
        _reject_superseded_session_documents(
            self.db,
            session_id="session-1",
            active_doc_id=replacement.doc_id,
        )
        self.db.commit()
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        with patch.object(service, "extract_pdf_text") as extract_pdf_text:
            result = service.index_pdf(
                pdf_path="document-a.pdf",
                session_id="session-1",
                doc_id=document.doc_id,
            )

        self.db.refresh(document)
        self.assertIsNone(result)
        self.assertEqual(document.indexing_status, INDEX_STATUS_FAILED)
        extract_pdf_text.assert_not_called()

    def test_only_current_pending_document_can_become_ready(self):
        superseded_document = self._document("document-a", INDEX_STATUS_READY)
        current_document = self._document("document-b", INDEX_STATUS_PENDING)
        _reject_superseded_session_documents(
            self.db,
            session_id="session-1",
            active_doc_id=current_document.doc_id,
        )
        self.db.commit()
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        with (
            patch.object(
                service,
                "extract_pdf_text",
                return_value=[ExtractedPage(page_number=1, text="Current document")],
            ),
            patch.object(
                service,
                "chunk_pages",
                return_value=[TextChunk("Current document", 1, None, 0)],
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
                doc_id=current_document.doc_id,
            )

        ready_documents = (
            self.db.query(StudentDocument)
            .filter(StudentDocument.indexing_status == INDEX_STATUS_READY)
            .all()
        )
        self.db.refresh(superseded_document)
        self.assertEqual(result.doc_id, current_document.doc_id)
        self.assertEqual(superseded_document.indexing_status, INDEX_STATUS_FAILED)
        self.assertEqual([document.doc_id for document in ready_documents], ["document-b"])

    def test_older_upload_cannot_become_ready_after_newer_upload_exists(self):
        older_document = self._document("document-a", INDEX_STATUS_PENDING)
        newer_document = self._document("document-b", INDEX_STATUS_PENDING)
        older_document.uploaded_at = datetime.utcnow() - timedelta(seconds=1)
        newer_document.uploaded_at = datetime.utcnow()
        self.db.commit()
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        transitioned = service._mark_ready_if_pending(older_document.doc_id)

        self.db.refresh(older_document)
        self.assertFalse(transitioned)
        self.assertEqual(older_document.indexing_status, INDEX_STATUS_FAILED)

    def test_pending_and_failed_documents_are_excluded_from_published_index(self):
        ready_document = self._document("ready", INDEX_STATUS_READY)
        pending_document = self._document("pending", INDEX_STATUS_PENDING)
        failed_document = self._document("failed", INDEX_STATUS_FAILED)
        self._chunk(ready_document, "ready content")
        self._chunk(pending_document, "pending content")
        self._chunk(failed_document, "failed content")
        self.db.commit()
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        with (
            patch.object(
                service,
                "_embed_texts",
                return_value=np.array([[1.0, 0.0]], dtype="float32"),
            ) as embed_texts,
            patch.dict(sys.modules, {"faiss": FakeFaiss}),
        ):
            _, metadata_path = service.rebuild_session_index("session-1")

        self.assertEqual(embed_texts.call_args.args[0], ["ready content"])
        metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
        self.assertEqual([item["doc_id"] for item in metadata], ["ready"])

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
