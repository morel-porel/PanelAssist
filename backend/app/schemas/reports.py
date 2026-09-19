from datetime import date, datetime, time

from pydantic import BaseModel


class ReportSessionInfo(BaseModel):
    session_id: str
    title: str
    status: str
    defense_date: date
    defense_time: time | None
    closed_at: datetime | None


class ReportPanelistInfo(BaseModel):
    panelist_id: str
    name: str


class ReportAuditInfo(BaseModel):
    action: str
    logged_at: datetime
    payload: list[dict] | dict | str | None


class ReportSuggestionInfo(BaseModel):
    criterion_id: str
    criterion_name: str
    panelist_id: str
    score: float | None
    is_insufficient: bool
    generated_at: datetime


class ReportPanelistScore(BaseModel):
    reason: str | None = None
    panelist_id: str
    panelist_name: str
    submission_state: str
    final_score: float | None
    suggestion_score: float | None
    override_flag: bool | None
    submitted_at: datetime | None
    audit: ReportAuditInfo | None


class ReportCriterionSummary(BaseModel):
    criterion_id: str
    criterion_name: str
    panelist_scores: list[ReportPanelistScore]
    suggestions: list[ReportSuggestionInfo]


class ReportStudentSummary(BaseModel):
    details_visible: bool = True
    student_id: str
    name: str
    defense_order: int
    submission_state: str
    submission_count: int
    total_panelists: int
    criteria: list[ReportCriterionSummary]


class ConsolidatedReportSummary(BaseModel):
    session: ReportSessionInfo
    panelists: list[ReportPanelistInfo]
    students: list[ReportStudentSummary]
