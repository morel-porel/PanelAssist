import csv
import io
import sys
import unittest
from datetime import date, datetime
from pathlib import Path
from types import SimpleNamespace
from unittest import mock

from fastapi import FastAPI, HTTPException
from fastapi.testclient import TestClient

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.api.routes import reports
from app.schemas.reports import (
    ConsolidatedReportSummary,
    ReportCriterionSummary,
    ReportPanelistInfo,
    ReportPanelistScore,
    ReportSessionInfo,
    ReportStudentSummary,
)


class ReportProjectionTests(unittest.TestCase):
    def test_csv_rows_use_stable_headers_and_pending_state(self):
        summary = ConsolidatedReportSummary(
            session=ReportSessionInfo(
                session_id="session-1",
                title="Defense",
                status="Closed",
                defense_date=date(2026, 8, 30),
                defense_time=None,
                closed_at=None,
            ),
            panelists=[
                ReportPanelistInfo(panelist_id="panelist-1", name="Panelist 1"),
                ReportPanelistInfo(panelist_id="panelist-2", name="Panelist 2"),
            ],
            students=[
                ReportStudentSummary(
                    student_id="student-1",
                    name="Student 1",
                    defense_order=1,
                    submission_state=reports.PENDING,
                    submission_count=1,
                    total_panelists=2,
                    criteria=[
                        ReportCriterionSummary(
                            criterion_id="clarity",
                            criterion_name="Clarity",
                            suggestions=[],
                            panelist_scores=[
                                ReportPanelistScore(
                                    panelist_id="panelist-1",
                                    panelist_name="Panelist 1",
                                    submission_state=reports.SUBMITTED,
                                    final_score=4,
                                    suggestion_score=None,
                                    override_flag=False,
                                    submitted_at=datetime(2026, 8, 30, 10, 0, 0),
                                    audit=None,
                                ),
                                ReportPanelistScore(
                                    panelist_id="panelist-2",
                                    panelist_name="Panelist 2",
                                    submission_state=reports.PENDING,
                                    final_score=None,
                                    suggestion_score=None,
                                    override_flag=None,
                                    submitted_at=None,
                                    audit=None,
                                ),
                            ],
                        )
                    ],
                )
            ],
        )

        rows = reports._summary_csv_rows(summary)
        csv_buffer = io.StringIO()
        writer = csv.DictWriter(csv_buffer, fieldnames=reports.CSV_HEADERS)
        writer.writeheader()
        writer.writerows(rows)
        parsed_rows = list(csv.DictReader(io.StringIO(csv_buffer.getvalue())))

        self.assertEqual(parsed_rows[0].keys(), set(reports.CSV_HEADERS))
        self.assertEqual(parsed_rows[0]["submission_state"], reports.SUBMITTED)
        self.assertEqual(parsed_rows[0]["final_score"], "4.0")
        self.assertEqual(parsed_rows[1]["submission_state"], reports.PENDING)
        self.assertEqual(parsed_rows[1]["final_score"], "")
        self.assertNotIn("final_grade", parsed_rows[0])

    def test_latest_audits_are_keyed_by_criterion_in_payload(self):
        earlier = SimpleNamespace(
            session_id="session-1",
            student_id="student-1",
            panelist_id="panelist-1",
            logged_at=datetime(2026, 8, 30, 9, 0, 0),
            payload_json='[{"criterion": "Clarity", "value": 4}, {"criterion": "Content", "value": 5}]',
        )
        later = SimpleNamespace(
            session_id="session-1",
            student_id="student-1",
            panelist_id="panelist-1",
            logged_at=datetime(2026, 8, 30, 10, 0, 0),
            payload_json='[{"criterion": "Content", "value": 4}]',
        )

        class FakeQuery:
            def filter(self, *_args, **_kwargs):
                return self

            def order_by(self, *_args, **_kwargs):
                return self

            def all(self):
                return [earlier, later]

        db = SimpleNamespace(query=lambda *_args, **_kwargs: FakeQuery(), bind=SimpleNamespace())

        audit_map = reports._latest_audits(db, "session-1")

        self.assertEqual(audit_map[("student-1", "panelist-1", "Clarity")].logged_at, earlier.logged_at)
        self.assertEqual(audit_map[("student-1", "panelist-1", "Content")].logged_at, later.logged_at)


class ReportEndpointAuthorizationTests(unittest.TestCase):
    def setUp(self):
        self.app = FastAPI()
        self.app.include_router(reports.router)
        self.session = SimpleNamespace(
            session_id="session-1",
            title="Defense",
            status="Closed",
            defense_date=date(2026, 8, 30),
            defense_time=None,
            closed_at=None,
            rubric_id="rubric-1",
        )
        self.db = SimpleNamespace()
        self.app.dependency_overrides[reports.get_db] = lambda: self.db
        self.client = TestClient(self.app)

    def tearDown(self):
        self.client.close()

    def test_summary_endpoint_requires_session_access(self):
        self.app.dependency_overrides[reports.require_session_access] = lambda session_id, credentials=None, db=None: {"session": self.session}

        with mock.patch.object(
            reports,
            "build_consolidated_report_summary",
            return_value=ConsolidatedReportSummary(
                session=ReportSessionInfo(
                    session_id="session-1",
                    title="Defense",
                    status="Closed",
                    defense_date=date(2026, 8, 30),
                    defense_time=None,
                    closed_at=None,
                ),
                panelists=[],
                students=[],
            ),
        ):
            response = self.client.get("/api/reports/sessions/session-1/summary")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["session"]["session_id"], "session-1")

    def test_summary_endpoint_rejects_unauthorized_request(self):
        def deny_access(session_id: str, credentials=None, db=None):
            raise HTTPException(status_code=403, detail="You are not authorized to access this session")

        self.app.dependency_overrides[reports.require_session_access] = deny_access
        response = self.client.get("/api/reports/sessions/session-1/summary")

        self.assertEqual(response.status_code, 403)


if __name__ == "__main__":
    unittest.main()
