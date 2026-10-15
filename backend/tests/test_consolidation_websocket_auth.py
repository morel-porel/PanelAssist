import sys
import unittest
from datetime import date
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from starlette.websockets import WebSocketDisconnect

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.api.routes import consolidation_ws
from app.api.deps import authorize_session_access
from app.core.security import create_session_jwt
from app.db.database import Base
from app.models.session import Session, SessionPanelist
from app.models.user import User


class ConsolidationWebSocketAuthorizationTests(unittest.TestCase):
    def setUp(self):
        engine = create_engine(
            "sqlite://",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(engine)
        self.database = sessionmaker(bind=engine)()
        self.database.add_all(
            [
                User(user_id="assigned", name="Assigned", role="panelist"),
                User(user_id="unassigned", name="Unassigned", role="panelist"),
                Session(
                    session_id="session-a",
                    title="Session A",
                    session_code="A",
                    password_hash="unused",
                    defense_date=date.today(),
                    status="Closed",
                ),
                Session(
                    session_id="session-b",
                    title="Session B",
                    session_code="B",
                    password_hash="unused",
                    defense_date=date.today(),
                    status="Closed",
                ),
                 Session(
                    session_id="session-c",
                    title="Session C",
                    session_code="C",
                    password_hash="unused",
                    defense_date=date.today(),
                    status="Active",
                ),
            ]
        )
        self.database.flush()
        self.database.add(SessionPanelist(session_id="session-a", panelist_id="assigned", credential_hash="test-only", credential_version=1))
        self.database.add(SessionPanelist(session_id="session-c", panelist_id="assigned", credential_hash="test-only", credential_version=1))
        self.database.commit()

        app = FastAPI()
        app.include_router(consolidation_ws.router)
        app.dependency_overrides[consolidation_ws.get_db] = self._database_override
        self.client = TestClient(app)

    def tearDown(self):
        self.client.close()
        self.database.close()

    def _database_override(self):
        yield self.database

    @staticmethod
    def _token(session_id, panelist_id):
        return create_session_jwt(session_id, panelist_id, None, [], credential_version=1)

    def assert_rejected(self, url):
        with self.assertRaises(WebSocketDisconnect) as error:
            with self.client.websocket_connect(url):
                pass
        self.assertEqual(error.exception.code, 1008)

    def test_rejects_missing_token(self):
        self.assert_rejected("/ws/consolidation/session-a")

    def test_rejects_token_for_another_session(self):
        token = self._token("session-b", "assigned")
        self.assert_rejected(f"/ws/consolidation/session-a?token={token}")

    def test_rejects_unassigned_panelist(self):
        token = self._token("session-a", "unassigned")
        self.assert_rejected(f"/ws/consolidation/session-a?token={token}")

    def test_accepts_assigned_panelist(self):
        token = self._token("session-c", "assigned")
        with self.client.websocket_connect(
            f"/ws/consolidation/session-c?token={token}"
        ) as websocket:
            websocket.close()

    def test_rejects_when_session_closed(self):
        token = self._token("session-c", "assigned")
        session = self.database.query(Session).filter_by(session_id="session-c").one()
        session.status = "Closed"
        self.database.commit()
        self.assert_rejected(f"/ws/consolidation/session-c?token={token}")

    def test_rejects_replayed_token_after_session_close_on_rest(self):
        token = self._token("session-c", "assigned")
        credentials = HTTPAuthorizationCredentials(
            scheme="Bearer",
            credentials=token,
        )
        authorize_session_access(
            session_id="session-c",
            credentials=credentials,
            db=self.database,
        )

        session = self.database.query(Session).filter_by(session_id="session-c").one()
        session.status = "Closed"
        self.database.commit()

        with self.assertRaises(HTTPException) as error:
            authorize_session_access(
                session_id="session-c",
                credentials=credentials,
                db=self.database,
            )
        self.assertEqual(error.exception.status_code, 401)

if __name__ == "__main__":
    unittest.main()
