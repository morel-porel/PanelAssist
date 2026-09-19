import sys
import unittest
from datetime import date
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import Mock, patch

from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.api.routes.documents import manual_query
from app.api.routes import scores as score_routes
from app.api.routes.scores import submit_scores
from app.core.security import create_session_jwt
from app.db.database import Base
from app.models.document import StudentDocument
from app.models.retrieval_log import RetrievalLog
from app.models.rubric import DEFAULT_RUBRIC_CRITERIA, Rubric
from app.models.score import PanelistScore
from app.models.session import Session, SessionPanelist
from app.models.student import Student
from app.models.transcript import TranscriptSegment
from app.models.user import User
from app.schemas.documents import ManualQueryRequest
from app.schemas.scores import ScoreItem, ScoreSubmitRequest
from app.services.transcript_repository import TranscriptRepository


class StudentAttributionTests(unittest.TestCase):
    def setUp(self):
        engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(engine)
        self.db = sessionmaker(bind=engine)()

        self.db.add_all(
            [
                User(user_id="panelist-1", name="Panelist", role="panelist"),
                Rubric(rubric_id="rubric-1", name="Rubric", is_template=True),
                Session(
                    session_id="session-a",
                    title="Session A",
                    session_code="A",
                    password_hash="unused",
                    defense_date=date.today(),
                    status="Active",
                    rubric_id="rubric-1",
                ),
                Session(
                    session_id="session-b",
                    title="Session B",
                    session_code="B",
                    password_hash="unused",
                    defense_date=date.today(),
                    status="Active",
                ),
            ]
        )
        self.db.flush()
        self.db.add_all(
            [
                SessionPanelist(session_id="session-a", panelist_id="panelist-1", credential_hash="test-only", credential_version=1),
                Student(student_id="student-a", session_id="session-a", name="A", defense_order=1),
                Student(student_id="student-b", session_id="session-a", name="B", defense_order=2),
                Student(student_id="student-other", session_id="session-b", name="Other", defense_order=1),
                StudentDocument(
                    doc_id="document-a",
                    session_id="session-a",
                    original_filename="document.pdf",
                    file_path="unused",
                    indexing_status="ready",
                ),
            ]
        )
        self.db.commit()
        token = create_session_jwt(
            session_id="session-a",
            panelist_id="panelist-1",
            rubric_config=None,
            student_list=[],
            credential_version=1,
        )
        self.credentials = Mock(scheme="Bearer", credentials=token)

    def tearDown(self):
        self.db.close()

    def test_transcripts_remain_attributed_across_student_switch(self):
        repository = TranscriptRepository(self.db)
        repository.save_segment("session-a", "student-a", "Student A text", 1)
        repository.save_segment("session-a", "student-b", "Student B text", 2)

        segments = self.db.query(TranscriptSegment).order_by(TranscriptSegment.sequence_number).all()
        self.assertEqual(
            [(segment.student_id, segment.text) for segment in segments],
            [("student-a", "Student A text"), ("student-b", "Student B text")],
        )

    def test_transcript_without_student_is_rejected(self):
        with self.assertRaisesRegex(ValueError, "student_id is required"):
            TranscriptRepository(self.db).save_segment(
                "session-a",
                None,
                "Unattributed text",
                1,
            )

    def test_scores_for_two_students_persist_and_consolidate_separately(self):
        with patch.object(score_routes.anyio.from_thread, "run") as emit:
            submit_scores(self._score_request("student-a", 4), self.credentials, self.db)
            submit_scores(self._score_request("student-b", 3), self.credentials, self.db)

        scores = self.db.query(PanelistScore).all()
        by_student = {}
        for score in scores:
            by_student.setdefault(score.student_id, set()).add(score.final_score)
        self.assertEqual(by_student, {"student-a": {4.0}, "student-b": {3.0}})
        emitted_student_ids = [call.args[2].student_id for call in emit.call_args_list]
        self.assertEqual(emitted_student_ids, ["student-a", "student-b"])

    def test_cross_session_student_is_rejected(self):
        with self.assertRaises(HTTPException) as error:
            submit_scores(
                self._score_request("student-other", 4),
                self.credentials,
                self.db,
            )

        self.assertEqual(error.exception.status_code, 422)
        self.assertEqual(self.db.query(PanelistScore).count(), 0)

    def test_manual_retrieval_logs_active_student(self):
        result = SimpleNamespace(
            rank=1,
            source_filename="document.pdf",
            section_label="Methods",
            page_number=2,
            passage_text="Evidence",
        )
        with patch(
            "app.api.routes.documents.SemanticRetrievalEngine.query",
            return_value=([result], 5),
        ):
            manual_query(
                ManualQueryRequest(
                    session_id="session-a",
                    student_id="student-b",
                    query_text="methodology",
                ),
                self.credentials,
                self.db,
            )

        log = self.db.query(RetrievalLog).one()
        self.assertEqual(log.session_id, "session-a")
        self.assertEqual(log.student_id, "student-b")
        self.assertEqual(log.trigger_type, "manual")

    @staticmethod
    def _score_request(student_id, value):
        return ScoreSubmitRequest(
            session_id="session-a",
            student_id=student_id,
            panelist_id="panelist-1",
            scores=[
                ScoreItem(criterion=criterion["criterion_name"], value=value)
                for criterion in DEFAULT_RUBRIC_CRITERIA
            ],
        )


if __name__ == "__main__":
    unittest.main()
