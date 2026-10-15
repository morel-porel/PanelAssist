"""HTTP integration with real DOCX/PDF extraction, embeddings and on-disk FAISS."""
import io
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
import docx
import fitz
from fastapi.testclient import TestClient
from document_upload_fixture import create_fixture


class UploadIntegrationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.directory = tempfile.TemporaryDirectory()
        cls.app, cls.factory, cls.patches, cls.tokens = create_fixture(cls.directory.name)
        cls.client = TestClient(cls.app)

    @classmethod
    def tearDownClass(cls):
        cls.client.close()
        for item in reversed(cls.patches):
            item.stop()
        cls.factory.kw['bind'].dispose()
        cls.directory.cleanup()

    def upload(self, name, content, token='admin'):
        return self.client.post('/api/documents/upload', data={'session_id': 'upload-session'},
                                files={'file': (name, content)},
                                headers={'Authorization': 'Bearer ' + self.tokens[token]} if token else {})

    def test_pdf_and_docx_upload_index_and_retrieve(self):
        word = docx.Document()
        word.add_heading('Methods', level=1)
        word.add_paragraph('The cobalt otter protocol measures river turbidity using optical sensors.')
        stream = io.BytesIO()
        word.save(stream)
        pdf = fitz.open()
        page = pdf.new_page()
        page.insert_text((72, 72), 'The amber falcon protocol measures coastal salinity.')
        pdf_bytes = pdf.tobytes()
        pdf.close()
        for name, content in [('research.DOCX', stream.getvalue()), ('appendix.pdf', pdf_bytes)]:
            response = self.upload(name, content)
            self.assertEqual(response.status_code, 200, response.text)
            self.assertEqual(response.json()['indexing_status'], 'pending')
            from app.models.document import StudentDocument, DocumentChunk
            with self.factory() as db:
                record = db.get(StudentDocument, response.json()['doc_id'])
                self.assertEqual(record.session_id, 'upload-session')
                self.assertEqual(record.indexing_status, 'ready', record.failure_reason)
                self.assertTrue(Path(record.file_path).is_file())
                self.assertGreater(db.query(DocumentChunk).filter_by(doc_id=record.doc_id).count(), 0)
        status = self.client.get('/api/documents/status', params={'session_id': 'upload-session'},
                                 headers={'Authorization': 'Bearer ' + self.tokens['admin']})
        self.assertEqual(status.status_code, 200)
        self.assertEqual({d['original_filename']: d['indexing_status'] for d in status.json()['documents'] if d['original_filename'] != 'broken.docx'}, {'research.DOCX': 'ready', 'appendix.pdf': 'ready'})
        for query, filename, phrase in [('cobalt otter river turbidity', 'research.DOCX', 'optical sensors'),
                                         ('amber falcon coastal salinity', 'appendix.pdf', 'coastal salinity')]:
            result = self.client.post('/api/documents/query', json={'session_id': 'upload-session',
                                      'student_id': 'student', 'query_text': query},
                                      headers={'Authorization': 'Bearer ' + self.tokens['panelist']})
            self.assertEqual(result.status_code, 200, result.text)
            self.assertEqual(result.json()['results'][0]['source_filename'], filename)
            self.assertIn(phrase, result.json()['results'][0]['passage_text'])

    def test_invalid_formats_signatures_size_and_authorization(self):
        for name, content in [('note.txt', b'hello'), ('fake.docx', b'hello'), ('fake.pdf', b'hello')]:
            with self.subTest(name=name):
                self.assertEqual(self.upload(name, content).status_code, 400)
        with patch('app.api.routes.documents.MAX_UPLOAD_BYTES', 8):
            self.assertEqual(self.upload('large.pdf', b'%PDF-' + b'x' * 10).status_code, 413)
        self.assertEqual(self.upload('paper.docx', b'PKbroken', token=None).status_code, 401)
        self.assertEqual(self.upload('paper.docx', b'PKbroken', token='other').status_code, 403)
        # ZIP-looking corruption passes the cheap header check but must fail processing safely.
        result = self.upload('broken.docx', b'PKbroken')
        self.assertEqual(result.status_code, 200)
        from app.models.document import StudentDocument, DocumentChunk
        with self.factory() as db:
            record = db.get(StudentDocument, result.json()['doc_id'])
            self.assertEqual(record.indexing_status, 'failed')
            self.assertTrue(record.failure_reason)
            self.assertEqual(db.query(DocumentChunk).filter_by(doc_id=record.doc_id).count(), 0)


if __name__ == '__main__':
    unittest.main()

