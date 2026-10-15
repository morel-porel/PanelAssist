import sys
import unittest
from datetime import date
from pathlib import Path

from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
from starlette.websockets import WebSocketDisconnect

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.api import deps
from app.api.routes import auth, consolidation_ws, reports, sessions
from app.core.security import create_admin_jwt, create_session_jwt, hash_password
from app.db.database import Base
from app.models.session import Session, SessionPanelist
from app.models.user import User
from app.services.panelist_credentials import issue_credential


class CloseSessionLockoutTests(unittest.TestCase):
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
                User(user_id="admin-1", name="Admin", role="session_admin"),
                User(user_id="panelist-1", name="Panelist", role="panelist"),
                Session(
                    session_id="session-active",
                    title="Active session",
                    session_code="ACTIVE",
                    password_hash=hash_password("session-password"),
                    defense_date=date.today(),
                    status="Active",
                    created_by="admin-1",
                ),
            ]
        )
        self.database.flush()
        assignment = SessionPanelist(
            session_id="session-active",
            panelist_id="panelist-1",
        )
        self.database.add(assignment)
        self.database.flush()
        self.panelist_secret = issue_credential(assignment)
        self.database.commit()

        app = FastAPI()
        app.include_router(auth.router)
        app.include_router(sessions.router)
        app.include_router(consolidation_ws.router)
        app.include_router(reports.router)
        app.dependency_overrides[auth.get_db] = self._database_override
        app.dependency_overrides[sessions.get_db] = self._database_override
        app.dependency_overrides[deps.get_db] = self._database_override
        app.dependency_overrides[reports.get_db] = self._database_override
        self.client = TestClient(app)
        self.old_token = create_session_jwt(
            "session-active",
            "panelist-1",
            None,
            [],
            credential_version=assignment.credential_version,
        )
        self.admin_token = create_admin_jwt("admin-1", "Admin")

    def tearDown(self):
        self.client.close()
        self.database.close()

    def _database_override(self):
        yield self.database

    def _authorization(self, token=None):
        return {"Authorization": f"Bearer {token or self.old_token}"}

    def test_old_token_is_rejected_after_close_on_rest_and_websocket(self):
        close_response = self.client.post(
            "/api/sessions/session-active/close",
            headers=self._authorization(),
        )
        self.assertEqual(close_response.status_code, 200)

        rest_response = self.client.get(
            "/api/sessions/session-active/panelists",
            headers=self._authorization(),
        )
        self.assertEqual(rest_response.status_code, 401)

        with self.assertRaises(WebSocketDisconnect) as error:
            with self.client.websocket_connect(
                f"/ws/consolidation/session-active?token={self.old_token}"
            ):
                pass
        self.assertEqual(error.exception.code, 1008)

    def test_fresh_token_cannot_bypass_closed_session(self):
        close_response = self.client.post(
            "/api/sessions/session-active/close",
            headers=self._authorization(),
        )
        self.assertEqual(close_response.status_code, 200)

        fresh_token = create_session_jwt(
            "session-active",
            "panelist-1",
            None,
            [],
            credential_version=1,
        )
        rest_response = self.client.get(
            "/api/sessions/session-active/panelists",
            headers=self._authorization(fresh_token),
        )
        self.assertEqual(rest_response.status_code, 401)

    def test_closed_session_rejects_new_panelist_login(self):
        close_response = self.client.post(
            "/api/sessions/session-active/close",
            headers=self._authorization(),
        )
        self.assertEqual(close_response.status_code, 200)

        login_response = self.client.post(
            "/api/auth/session-login",
            json={
                "session_code": "ACTIVE",
                "password": "session-password",
                "panelist_slot": 0,
                "panelist_key": self.panelist_secret,
            },
        )
        self.assertEqual(login_response.status_code, 401)

    def test_admin_can_read_closed_session_summary_and_csv(self):
        close_response = self.client.post(
            "/api/sessions/session-active/close",
            headers=self._authorization(),
        )
        self.assertEqual(close_response.status_code, 200)

        headers = {"Authorization": f"Bearer {self.admin_token}"}
        summary_response = self.client.get(
            "/api/reports/sessions/session-active/summary",
            headers=headers,
        )
        csv_response = self.client.get(
            "/api/reports/sessions/session-active/csv",
            headers=headers,
        )
        self.assertEqual(summary_response.status_code, 200)
        self.assertEqual(csv_response.status_code, 200)


if __name__ == "__main__":
    unittest.main()
