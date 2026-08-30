import csv
import io
import sys
import unittest
from datetime import date, datetime
from pathlib import Path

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


if __name__ == "__main__":
    unittest.main()
