import asyncio
import sys
import unittest
from datetime import UTC, date, datetime
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.db.database import Base
from app.models.retrieval_log import RetrievalLog
from app.models.session import Session
from app.models.student import Student
from app.services.automatic_claim_retrieval import _retrieve_and_log, process_automatic_claim
from app.services.claim_detection import ClaimDetectionService


class ClaimDetectionTests(unittest.TestCase):
    def setUp(self):
        self.detector = ClaimDetectionService()

    def test_substantive_claim_is_candidate(self):
        self.assertTrue(
            self.detector.is_claim_candidate(
                "Our model improved accuracy by 15 percent compared with the baseline."
            )
        )

    def test_short_polite_turn_is_not_candidate(self):
        self.assertFalse(self.detector.is_claim_candidate("Thank you."))

    def test_asr_inflection_and_spoken_number_still_trigger_claim(self):
        self.assertTrue(
            self.detector.is_claim_candidate(
                "The drive to work use three forms of intelligence human, artificial and augmented intelligence."
            )
        )

    def test_substantive_maintain_statement_is_candidate(self):
        self.assertTrue(
            self.detector.is_claim_candidate(
                "A self-driving vehicle can maintain its lane and keep an appropriate distance from the vehicle ahead."
            )
        )

    def test_duplicate_claim_is_suppressed_per_student(self):
        claim = "Our dataset contained 2,000 respondents during the final evaluation."
        self.assertTrue(self.detector.should_trigger("session-a", "student-a", claim))
        self.assertFalse(self.detector.should_trigger("session-a", "student-a", claim))
        self.assertTrue(self.detector.should_trigger("session-a", "student-b", claim))

    def test_duplicate_suppression_does_not_hide_another_panelists_evidence(self):
        claim = "Our dataset contained 2,000 respondents during the final evaluation."
        self.assertTrue(
            self.detector.should_trigger("session-a", "student-a", claim, "panelist-a")
        )
        self.assertTrue(
            self.detector.should_trigger("session-a", "student-a", claim, "panelist-b")
        )


class AutomaticRetrievalPersistenceTests(unittest.TestCase):
    def setUp(self):
        engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(engine)
        self.SessionFactory = sessionmaker(bind=engine)
        with self.SessionFactory() as db:
            db.add_all(
                [
                    Session(
                        session_id="session-a",
                        title="A",
                        session_code="A",
                        password_hash="unused",
                        defense_date=date.today(),
                        status="Active",
                    ),
                    Session(
                        session_id="session-b",
                        title="B",
                        session_code="B",
                        password_hash="unused",
                        defense_date=date.today(),
                        status="Active",
                    ),
                    Student(
                        student_id="student-a",
                        session_id="session-a",
                        name="A",
                        defense_order=1,
                    ),
                    Student(
                        student_id="student-b",
                        session_id="session-b",
                        name="B",
                        defense_order=1,
                    ),
                ]
            )
            db.commit()

    def test_automatic_retrieval_logs_originating_student_and_source(self):
        result = SimpleNamespace(
            rank=1,
            source_filename="research.pdf",
            section_label="Results",
            page_number=4,
            passage_text="Accuracy was measured against the baseline.",
        )
        with (
            patch("app.services.automatic_claim_retrieval.SessionLocal", self.SessionFactory),
            patch(
                "app.services.automatic_claim_retrieval.SemanticRetrievalEngine.query",
                return_value=([result], 8),
            ) as query,
        ):
            results, latency = _retrieve_and_log(
                session_id="session-a",
                student_id="student-a",
                claim_text="Our model improved accuracy by 15 percent.",
            )

        query.assert_called_once_with(
            query_text="Our model improved accuracy by 15 percent.",
            session_id="session-a",
        )
        self.assertEqual(results[0]["source_filename"], "research.pdf")
        self.assertEqual(latency, 8)
        with self.SessionFactory() as db:
            log = db.query(RetrievalLog).one()
            self.assertEqual(log.session_id, "session-a")
            self.assertEqual(log.student_id, "student-a")
            self.assertEqual(log.trigger_type, "auto")

    def test_cross_session_student_is_rejected_before_retrieval(self):
        with (
            patch("app.services.automatic_claim_retrieval.SessionLocal", self.SessionFactory),
            patch("app.services.automatic_claim_retrieval.SemanticRetrievalEngine.query") as query,
        ):
            with self.assertRaisesRegex(ValueError, "does not belong"):
                _retrieve_and_log(
                    session_id="session-a",
                    student_id="student-b",
                    claim_text="A substantive claim about a result.",
                )
        query.assert_not_called()


class AutomaticRetrievalFailureTests(unittest.IsolatedAsyncioTestCase):
    async def test_failure_emits_non_blocking_student_scoped_error(self):
        detected_at = datetime.now(UTC)
        with (
            patch(
                "app.services.automatic_claim_retrieval.asyncio.to_thread",
                new=AsyncMock(side_effect=RuntimeError("index unavailable")),
            ),
            patch(
                "app.services.automatic_claim_retrieval.scoring_websocket_emitter.emit_claim_retrieval_error",
                new=AsyncMock(),
            ) as emit_error,
        ):
            await process_automatic_claim(
                session_id="session-a",
                panelist_id="panelist-a",
                student_id="student-a",
                transcript_segment_id="segment-a",
                claim_text="Our model improved accuracy by 15 percent.",
                detected_at=detected_at,
            )

        emit_error.assert_awaited_once_with(
            session_id="session-a",
            panelist_id="panelist-a",
            student_id="student-a",
            transcript_segment_id="segment-a",
            claim_text="Our model improved accuracy by 15 percent.",
            detected_at=detected_at,
        )


if __name__ == "__main__":
    unittest.main()
