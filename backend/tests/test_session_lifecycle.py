import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

from fastapi import HTTPException

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.api import deps
from app.api.routes import sessions
from app.models.document import StudentDocument
from app.models.session import Session, SessionPanelist
from app.models.student import Student


def document_state(indexing_status, doc_id="document-1", filename="document.pdf"):
    return SimpleNamespace(
        doc_id=doc_id,
        original_filename=filename,
        indexing_status=indexing_status,
        failure_reason=None,
    )


class FakeQuery:
    def __init__(self, rows):
        self.rows = rows

    def join(self, *_args):
        return self

    def filter(self, *_args):
        return self

    def order_by(self, *_args):
        return self

    def all(self):
        return self.rows

    def first(self):
        return self.rows[0] if self.rows else None


class FakeDatabase:
    def __init__(self, session, panelists=None, documents=None, students=None):
        self.session = session
        self.panelists = panelists or []
        self.documents = documents or []
        self.students = students or []
        self.commits = 0

    def query(self, model):
        if model is Session:
            return FakeQuery([self.session] if self.session else [])
        if model is SessionPanelist:
            return FakeQuery(self.panelists)
        if model is StudentDocument:
            return FakeQuery(self.documents)
        if model is Student:
            return FakeQuery(self.students)
        return FakeQuery([])

    def commit(self):
        self.commits += 1

    def refresh(self, _record):
        pass


class FakeRepository:
    def __init__(self, rubric_valid=True):
        self.rubric_valid = rubric_valid

    def resolve_rubric_config(self, _rubric_id):
        return {"criteria": [1, 2, 3, 4]} if self.rubric_valid else None

    def is_rubric_usable(self, _config):
        return self.rubric_valid


class SessionLifecycleTests(unittest.TestCase):
    def setUp(self):
        self.session = SimpleNamespace(
            session_id="session-1",
            title="Defense",
            rubric_id=None,
            created_by="admin-1",
            status="Pending",
            closed_at=None,
        )

    def test_readiness_requires_all_three_checks(self):
        db = FakeDatabase(
            self.session,
            panelists=[SimpleNamespace(panelist_id="panelist-1")],
            documents=[document_state("pending")],
        )
        readiness = sessions._readiness(self.session, db, FakeRepository())

        self.assertFalse(readiness["ready"])
        self.assertEqual(
            readiness["checks"],
            {
                "panelists_assigned": True,
                "rubric_valid": True,
                "document_ready": False,
            },
        )

    def test_each_missing_requirement_blocks_readiness(self):
        cases = [
            ([], [document_state("ready")], True, "panelists_assigned"),
            ([SimpleNamespace(panelist_id="panelist-1")], [document_state("ready")], False, "rubric_valid"),
            ([SimpleNamespace(panelist_id="panelist-1")], [], True, "document_ready"),
        ]

        for panelists, documents, rubric_valid, failed_check in cases:
            with self.subTest(failed_check=failed_check):
                readiness = sessions._readiness(
                    self.session,
                    FakeDatabase(self.session, panelists=panelists, documents=documents),
                    FakeRepository(rubric_valid=rubric_valid),
                )
                self.assertFalse(readiness["ready"])
                self.assertFalse(readiness["checks"][failed_check])

    def test_all_requirements_make_session_ready(self):
        readiness = sessions._readiness(
            self.session,
            FakeDatabase(
                self.session,
                panelists=[SimpleNamespace(panelist_id="panelist-1")],
                documents=[document_state("ready")],
            ),
            FakeRepository(),
        )
        self.assertTrue(readiness["ready"])

    def test_readiness_lists_documents_and_requires_at_least_one_ready(self):
        documents = [
            SimpleNamespace(
                doc_id="ready-doc",
                original_filename="main.pdf",
                indexing_status="ready",
                failure_reason=None,
            ),
            SimpleNamespace(
                doc_id="failed-doc",
                original_filename="appendix.pdf",
                indexing_status="failed",
                failure_reason="Unreadable PDF",
            ),
        ]
        readiness = sessions._readiness(
            self.session,
            FakeDatabase(
                self.session,
                panelists=[SimpleNamespace(panelist_id="panelist-1")],
                documents=documents,
            ),
            FakeRepository(),
        )

        self.assertTrue(readiness["checks"]["document_ready"])
        self.assertEqual(
            readiness["documents"],
            [
                {
                    "doc_id": "ready-doc",
                    "filename": "main.pdf",
                    "indexing_status": "ready",
                    "failure_reason": None,
                },
                {
                    "doc_id": "failed-doc",
                    "filename": "appendix.pdf",
                    "indexing_status": "failed",
                    "failure_reason": "Unreadable PDF",
                },
            ],
        )

    def test_start_keeps_pending_session_when_not_ready(self):
        db = FakeDatabase(self.session)
        with patch.object(sessions, "_readiness", return_value={"ready": False}):
            with self.assertRaises(HTTPException) as error:
                sessions.start_session(
                    access={"session": self.session, "role": "session_admin"},
                    db=db,
                )

        self.assertEqual(error.exception.status_code, 422)
        self.assertEqual(self.session.status, "Pending")
        self.assertEqual(db.commits, 0)

    def test_ready_session_transitions_pending_to_active(self):
        db = FakeDatabase(self.session)
        with patch.object(sessions, "_readiness", return_value={"ready": True}):
            result = sessions.start_session(
                access={"session": self.session, "role": "session_admin"},
                db=db,
            )

        self.assertEqual(result["status"], "Active")
        self.assertEqual(db.commits, 1)

    def test_closed_session_cannot_be_started(self):
        self.session.status = "Closed"
        db = FakeDatabase(self.session)
        with self.assertRaises(HTTPException) as error:
            sessions.start_session(
                access={"session": self.session, "role": "session_admin"},
                db=db,
            )

        self.assertEqual(error.exception.status_code, 409)
        self.assertEqual(self.session.status, "Closed")
        self.assertEqual(db.commits, 0)

    def test_close_transitions_only_active_session(self):
        self.session.status = "Active"
        db = FakeDatabase(self.session)

        result = sessions.close_session(
            access={"session": self.session, "role": "panelist"},
            db=db,
        )

        self.assertEqual(result["status"], "Closed")
        self.assertIsNotNone(self.session.closed_at)

    def test_unassigned_panelist_cannot_access_session(self):
        db = FakeDatabase(self.session, panelists=[])
        credentials = Mock(scheme="Bearer", credentials="token")

        with patch.object(
            deps,
            "decode_session_jwt",
            return_value={
                "sub": "panelist-2",
                "panelist_id": "panelist-2",
                "session_id": "session-1",
            },
        ):
            with self.assertRaises(HTTPException) as error:
                deps.require_session_access(
                    session_id="session-1",
                    credentials=credentials,
                    db=db,
                )

        self.assertEqual(error.exception.status_code, 403)


if __name__ == "__main__":
    unittest.main()
