import json
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import numpy as np
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.db.database import Base
from app.models.document import DocumentChunk, StudentDocument
from app.services.document_indexing import (
    DocumentIndexingService,
    INDEX_STATUS_FAILED,
    INDEX_STATUS_READY,
    INDEX_STATUS_PENDING,
)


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


def _build_docx(path: Path, *, headings_and_body: list[tuple[str, str]] | None = None, blank: bool = False):
    import docx

    document = docx.Document()
    if not blank:
        for heading_text, body_text in headings_and_body or []:
            document.add_heading(heading_text, level=1)
            document.add_paragraph(body_text)
    document.save(path)


class DocxLifecycleTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://")
        Base.metadata.create_all(self.engine)
        self.db = sessionmaker(bind=self.engine)()
        self.temp_dir = tempfile.TemporaryDirectory()

    def tearDown(self):
        self.db.close()
        self.engine.dispose()
        self.temp_dir.cleanup()

    def _pending_document(self, doc_id, docx_path):
        document = StudentDocument(
            doc_id=doc_id,
            session_id="session-1",
            original_filename=f"{doc_id}.docx",
            file_path=str(docx_path),
            indexing_status=INDEX_STATUS_PENDING,
        )
        self.db.add(document)
        self.db.commit()
        return document

    def test_valid_docx_indexes_to_ready_with_heading_sections(self):
        docx_path = Path(self.temp_dir.name) / "document-a.docx"
        _build_docx(
            docx_path,
            headings_and_body=[
                ("Introduction", "This is the introduction body text."),
                ("Methods", "This is the methods body text."),
            ],
        )
        document = self._pending_document("document-a", docx_path)
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        with patch.object(
            service,
            "rebuild_session_index",
            return_value=(Path("index"), Path("metadata")),
        ):
            result = service.index_docx(
                docx_path=docx_path,
                session_id="session-1",
                doc_id=document.doc_id,
            )

        self.db.refresh(document)
        self.assertIsNotNone(result)
        self.assertEqual(document.indexing_status, INDEX_STATUS_READY)

        chunks = (
            self.db.query(DocumentChunk)
            .filter(DocumentChunk.doc_id == document.doc_id)
            .order_by(DocumentChunk.chunk_sequence)
            .all()
        )
        self.assertEqual([chunk.section_label for chunk in chunks], ["Introduction", "Methods"])
        self.assertEqual([chunk.page_number for chunk in chunks], [1, 2])

    def test_corrupt_docx_marks_document_failed(self):
        docx_path = Path(self.temp_dir.name) / "document-b.docx"
        docx_path.write_bytes(b"not a real docx file")
        document = self._pending_document("document-b", docx_path)
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        with self.assertRaises(Exception):
            service.index_docx(
                docx_path=docx_path,
                session_id="session-1",
                doc_id=document.doc_id,
            )

        self.db.refresh(document)
        self.assertEqual(document.indexing_status, INDEX_STATUS_FAILED)
        self.assertTrue(document.failure_reason)

    def test_empty_docx_marks_document_failed(self):
        docx_path = Path(self.temp_dir.name) / "document-c.docx"
        _build_docx(docx_path, blank=True)
        document = self._pending_document("document-c", docx_path)
        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        with self.assertRaisesRegex(ValueError, "No extractable text found"):
            service.index_docx(
                docx_path=docx_path,
                session_id="session-1",
                doc_id=document.doc_id,
            )

        self.db.refresh(document)
        self.assertEqual(document.indexing_status, INDEX_STATUS_FAILED)

    def test_docx_chunk_metadata_includes_source_filename_for_retrieval(self):
        document = StudentDocument(
            doc_id="document-d",
            session_id="session-1",
            original_filename="document-d.docx",
            file_path="document-d.docx",
            indexing_status=INDEX_STATUS_READY,
        )
        self.db.add(document)
        self.db.flush()
        chunk = DocumentChunk(
            doc_id=document.doc_id,
            text="Section content",
            section_label="Introduction",
            page_number=1,
            chunk_sequence=0,
        )
        self.db.add(chunk)
        self.db.commit()

        service = DocumentIndexingService(self.db, index_root=self.temp_dir.name)

        with (
            patch.object(
                service,
                "_embed_texts",
                return_value=np.array([[1.0, 0.0]], dtype="float32"),
            ),
            patch.dict(sys.modules, {"faiss": FakeFaiss}),
        ):
            _, metadata_path = service.rebuild_session_index("session-1")

        metadata = json.loads(metadata_path.read_text(encoding="utf-8"))
        self.assertEqual(metadata[0]["source_filename"], "document-d.docx")
        self.assertEqual(metadata[0]["section_label"], "Introduction")


if __name__ == "__main__":
    unittest.main()
