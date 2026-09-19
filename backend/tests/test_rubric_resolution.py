import sys
import unittest
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from fastapi import FastAPI
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.api.routes import auth, scores, stream
from app.models.rubric import DEFAULT_RUBRIC_TEMPLATE


class FakeQuery:
    def filter(self, *_args):
        return self

    def order_by(self, *_args):
        return self

    def all(self):
        return [SimpleNamespace(panelist_id="panelist-1")]

    def first(self):
        return SimpleNamespace(student_id="student-1", panelist_id="panelist-1", credential_hash=__import__("hashlib").sha256(b"test-key").hexdigest(), credential_version=1)


class FakeDatabase:
    def query(self, *_args):
        return FakeQuery()

    def add(self, _record):
        pass

    def flush(self):
        pass

    def commit(self):
        pass

    def rollback(self):
        pass


def fake_database():
    yield FakeDatabase()


class StubSessionRepository:
    rubric_id = None
    rubric_config = DEFAULT_RUBRIC_TEMPLATE

    def __init__(self, _database):
        pass

    def find_by_code(self, _session_code):
        return SimpleNamespace(
            session_id="session-1",
            password_hash="unused",
            rubric_id=self.rubric_id,
            status="Active",
        )

    def find_by_id(self, _session_id):
        return SimpleNamespace(session_id="session-1", rubric_id=self.rubric_id, status="Active")

    def get_ordered_panelists(self, _session_id):
        return [("panelist-1", "Panelist One")]

    def get_ordered_panelist_ids(self, _session_id):
        return ["panelist-1"]

    def get_students(self, _session_id):
        return [
            SimpleNamespace(
                student_id="student-1",
                name="Ada Lovelace",
                defense_order=1,
            )
        ]

    def get_rubric_config(self, _rubric_id):
        return self.rubric_config

    def resolve_rubric_config(self, rubric_id):
        if rubric_id is None:
            return DEFAULT_RUBRIC_TEMPLATE
        return self.get_rubric_config(rubric_id)

    @staticmethod
    def criteria_from_rubric_config(rubric_config):
        return rubric_config.get("criteria", []) if rubric_config else []

    def is_rubric_usable(self, rubric_config):
        return len(self.criteria_from_rubric_config(rubric_config)) > 0


class UnavailableASR:
    def __init__(self, sample_rate):
        pass

    async def connect(self):
        return False

    async def close(self):
        pass


class RubricEntryPointTests(unittest.TestCase):
    def setUp(self):
        self.app = FastAPI()
        self.app.include_router(auth.router)
        self.app.include_router(scores.router)
        self.app.include_router(stream.router)
        self.app.dependency_overrides[auth.get_db] = fake_database
        self.app.dependency_overrides[scores.get_db] = fake_database
        self.app.dependency_overrides[stream.get_db] = fake_database
        self.client = TestClient(self.app)

    def tearDown(self):
        self.client.close()

    def test_login_uses_default_rubric_when_unattached(self):
        with (
            patch.object(auth, "SessionRepository", StubSessionRepository),
            patch.object(auth, "verify_password", return_value=True),
        ):
            response = self.client.post(
                "/api/auth/session-login",
                json={
                    "session_code": "DEF-001",
                    "password": "password",
                    "panelist_slot": 0,
                    "panelist_key": "test-key",
                },
            )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["rubric_config"], DEFAULT_RUBRIC_TEMPLATE)

    def test_login_rejects_rubric_with_empty_criteria(self):
        StubSessionRepository.rubric_id = "undersized-rubric"
        StubSessionRepository.rubric_config = {"criteria": []}
        try:
            with (
                patch.object(auth, "SessionRepository", StubSessionRepository),
                patch.object(auth, "verify_password", return_value=True),
            ):
                response = self.client.post(
                    "/api/auth/session-login",
                    json={"session_code": "DEF-001", "password": "password", "panelist_slot": 0},
                )
        finally:
            StubSessionRepository.rubric_id = None
            StubSessionRepository.rubric_config = DEFAULT_RUBRIC_TEMPLATE

        self.assertEqual(response.status_code, 422)

    def test_audio_stream_uses_default_rubric_when_unattached(self):
        with (
            patch.object(stream, "SessionRepository", StubSessionRepository),
            patch.object(stream, "ASRStreamingSession", UnavailableASR),
            patch.object(stream, "decode_session_jwt", return_value={"session_id": "session-1", "panelist_id": "panelist-1", "credential_version": 1}),
        ):
            with self.client.websocket_connect(
                "/stream/audio?session_id=session-1&panelist_id=panelist-1&student_id=student-1&token=test"
            ) as websocket:
                self.assertEqual(websocket.receive_json()["type"], "asr_error")

    def test_audio_stream_rejects_rubric_with_empty_criteria(self):
        StubSessionRepository.rubric_id = "undersized-rubric"
        StubSessionRepository.rubric_config = {"criteria": []}
        try:
            with (
                patch.object(stream, "SessionRepository", StubSessionRepository),
                patch.object(stream, "decode_session_jwt", return_value={"session_id": "session-1", "panelist_id": "panelist-1", "credential_version": 1}),
            ):
                with self.client.websocket_connect("/stream/audio?session_id=session-1&panelist_id=panelist-1&student_id=student-1&token=test") as websocket:
                    self.assertEqual(websocket.receive_json()["type"], "rubric_error")
        finally:
            StubSessionRepository.rubric_id = None
            StubSessionRepository.rubric_config = DEFAULT_RUBRIC_TEMPLATE

    def test_score_submission_uses_default_rubric_when_unattached(self):
        with (
            patch.object(scores, "SessionRepository", StubSessionRepository),
            patch.object(scores, "authorize_session_access", return_value={"role": "panelist", "user_id": "panelist-1"}),
            patch.object(scores.ScoreAuditLogger, "log"),
            patch.object(
                scores.ScoreConsolidationEngine,
                "consolidate_scores",
                return_value={},
            ),
            patch.object(
                scores.consolidation_websocket_emitter,
                "emit_score_update",
                new=AsyncMock(),
            ),
        ):
            response = self.client.post("/api/scores/submit", json=self._score_payload(), headers={"Authorization": "Bearer test"})

        self.assertEqual(response.status_code, 200)

    def test_score_submission_rejects_rubric_with_empty_criteria(self):
        StubSessionRepository.rubric_id = "undersized-rubric"
        StubSessionRepository.rubric_config = {"criteria": []}
        try:
            with (
                patch.object(scores, "SessionRepository", StubSessionRepository),
                patch.object(scores, "authorize_session_access", return_value={"role": "panelist", "user_id": "panelist-1"}),
            ):
                response = self.client.post("/api/scores/submit", json=self._score_payload(), headers={"Authorization": "Bearer test"})
        finally:
            StubSessionRepository.rubric_id = None
            StubSessionRepository.rubric_config = DEFAULT_RUBRIC_TEMPLATE

        self.assertEqual(response.status_code, 422)

    @staticmethod
    def _score_payload():
        return {
            "session_id": "session-1",
            "student_id": "student-1",
            "panelist_id": "panelist-1",
            "scores": [
                {"criterion": criterion["criterion_name"], "value": 4}
                for criterion in DEFAULT_RUBRIC_TEMPLATE["criteria"]
            ],
        }


if __name__ == "__main__":
    unittest.main()
