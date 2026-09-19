import csv
import io
import json

from fastapi import APIRouter, Depends, Response
from fastapi.responses import StreamingResponse
from sqlalchemy import String, cast, inspect
from sqlalchemy.orm import Session as DBSession

from app.api.deps import require_session_access
from app.db.base import get_db
from app.models.consolidated_score import ConsolidatedScore
from app.models.score import PanelistScore, ScoreAuditLog
from app.models.score_suggestion import ScoreSuggestion
from app.models.session import SessionPanelist
from app.models.student import Student
from app.models.user import User
from app.schemas.reports import (
    ConsolidatedReportSummary,
    ReportAuditInfo,
    ReportCriterionSummary,
    ReportPanelistInfo,
    ReportPanelistScore,
    ReportSessionInfo,
    ReportStudentSummary,
    ReportSuggestionInfo,
)
from app.services.score_consolidation import ScoreConsolidationEngine
from app.services.session_repository import SessionRepository

router = APIRouter(prefix="/api/reports", tags=["reports"])

SUBMITTED = "Submitted"
PENDING = "Pending"

CSV_HEADERS = [
    "session_id",
    "session_title",
    "session_status",
    "student_id",
    "student_name",
    "defense_order",
    "criterion_id",
    "criterion_name",
    "panelist_id",
    "panelist_name",
    "submission_state",
    "final_score",
    "reason",
    "suggestion_score",
    "override_flag",
    "submitted_at",
    "latest_suggestion_score",
    "latest_suggestion_insufficient",
    "latest_suggestion_generated_at",
    "latest_audit_action",
    "latest_audit_at",
]


@router.get(
    "/sessions/{session_id}/summary",
    response_model=ConsolidatedReportSummary,
)
def get_consolidated_summary(
    response: Response,
    access: dict = Depends(require_session_access),
    db: DBSession = Depends(get_db),
) -> ConsolidatedReportSummary:
    response.headers["Cache-Control"] = "no-store"
    return build_consolidated_report_summary(db, access["session"], viewer=access)


@router.get("/sessions/{session_id}/csv")
def export_consolidated_summary_csv(
    access: dict = Depends(require_session_access),
    db: DBSession = Depends(get_db),
) -> StreamingResponse:
    summary = build_consolidated_report_summary(db, access["session"], viewer=access)
    csv_buffer = io.StringIO()
    writer = csv.DictWriter(csv_buffer, fieldnames=CSV_HEADERS)
    writer.writeheader()

    for row in _summary_csv_rows(summary):
        writer.writerow(row)

    filename = f"panelassist-session-{summary.session.session_id}-summary.csv"
    return StreamingResponse(
        iter([csv_buffer.getvalue()]),
        media_type="text/csv",
        headers={
            "Cache-Control": "no-store",
            "Content-Disposition": f'attachment; filename="{filename}"',
        },
    )


def build_consolidated_report_summary(
    db: DBSession,
    session,
    viewer: dict | None = None,
) -> ConsolidatedReportSummary:
    session_id = session.session_id
    repo = SessionRepository(db)
    rubric_config = repo.resolve_rubric_config(session.rubric_id)
    rubric_criteria = repo.criteria_from_rubric_config(rubric_config)

    panelists = _get_session_panelists(db, session_id)
    students = _get_session_students(db, session_id)
    score_map = _latest_consolidated_scores(db, session_id)
    panelist_score_map = _latest_panelist_scores(db, session_id)
    suggestion_map = _latest_suggestions(db, session_id)
    audit_map = _latest_audits(db, session_id)

    student_summaries = []
    for student in students:
        live_view = ScoreConsolidationEngine.build_view(
            db=db,
            session_id=session_id,
            student_id=student.student_id,
        )
        criteria = _criteria_for_student(
            rubric_criteria=rubric_criteria,
            score_map=score_map,
            student_id=student.student_id,
        )
        criterion_names = [criterion["criterion_name"] for criterion in criteria]
        submitted_panelists = _completed_panelists(
            criteria=criterion_names,
            panelists=panelists,
            score_map=score_map,
            student_id=student.student_id,
        )

        details_visible = viewer is None or viewer["role"] == "session_admin" or viewer["user_id"] in submitted_panelists

        student_summaries.append(
            ReportStudentSummary(
                details_visible=details_visible,
                student_id=student.student_id,
                name=student.name,
                defense_order=student.defense_order,
                submission_state=(
                    SUBMITTED
                    if panelists and len(submitted_panelists) == len(panelists)
                    else PENDING
                ),
                submission_count=len(submitted_panelists),
                total_panelists=live_view.total_panelists,
                criteria=[
                    ReportCriterionSummary(
                        criterion_id=criterion["criterion_id"],
                        criterion_name=criterion["criterion_name"],
                        panelist_scores=[
                            _panelist_score_projection(
                                criterion_name=criterion["criterion_name"],
                                panelist=panelist,
                                panelist_score_map=panelist_score_map,
                                score_map=score_map,
                                audit_map=audit_map,
                                student_id=student.student_id,
                            )
                            for panelist in panelists
                        ],
                        suggestions=[
                            _suggestion_projection(suggestion)
                            for suggestion in suggestion_map.get(
                                (student.student_id, criterion["criterion_name"]),
                                [],
                            )
                        ],
                    )
                    for criterion in (criteria if details_visible else [])
                ],
            )
        )

    return ConsolidatedReportSummary(
        session=ReportSessionInfo(
            session_id=session.session_id,
            title=session.title,
            status=session.status,
            defense_date=session.defense_date,
            defense_time=session.defense_time,
            closed_at=session.closed_at,
        ),
        panelists=[
            ReportPanelistInfo(
                panelist_id=panelist["panelist_id"],
                name=panelist["name"],
            )
            for panelist in panelists
        ],
        students=student_summaries,
    )


def _get_session_panelists(db: DBSession, session_id: str) -> list[dict]:
    rows = (
        db.query(SessionPanelist.panelist_id, User.name)
        .outerjoin(User, SessionPanelist.panelist_id == User.user_id)
        .filter(SessionPanelist.session_id == session_id)
        .order_by(SessionPanelist.assigned_at.asc(), SessionPanelist.panelist_id.asc())
        .all()
    )
    return [
        {
            "panelist_id": panelist_id,
            "name": name or panelist_id,
        }
        for panelist_id, name in rows
    ]


def _get_session_students(db: DBSession, session_id: str) -> list[Student]:
    return (
        db.query(Student)
        .filter(Student.session_id == session_id)
        .order_by(Student.defense_order.asc(), Student.student_id.asc())
        .all()
    )


def _latest_consolidated_scores(
    db: DBSession,
    session_id: str,
) -> dict[tuple[str, str, str], ConsolidatedScore]:
    scores = (
        db.query(ConsolidatedScore)
        .filter(ConsolidatedScore.session_id == session_id)
        .order_by(ConsolidatedScore.submitted_at.asc())
        .all()
    )
    return {
        (score.student_id, score.panelist_id, score.criterion): score
        for score in scores
    }


def _latest_panelist_scores(
    db: DBSession,
    session_id: str,
) -> dict[tuple[str, str, str], PanelistScore]:
    scores = (
        db.query(PanelistScore)
        .filter(PanelistScore.session_id == session_id)
        .order_by(PanelistScore.submitted_at.asc())
        .all()
    )
    return {
        (score.student_id, score.panelist_id, score.criterion): score
        for score in scores
    }


def _latest_suggestions(
    db: DBSession,
    session_id: str,
) -> dict[tuple[str, str], list[ScoreSuggestion]]:
    if not inspect(db.bind).has_table(ScoreSuggestion.__tablename__):
        return {}

    suggestions = (
        db.query(ScoreSuggestion)
        .filter(cast(ScoreSuggestion.session_id, String) == session_id)
        .order_by(ScoreSuggestion.generated_at.desc())
        .all()
    )
    by_student_criterion: dict[tuple[str, str], list[ScoreSuggestion]] = {}
    seen: set[tuple[str, str, str]] = set()

    for suggestion in suggestions:
        student_id = str(suggestion.student_id)
        key = (student_id, suggestion.criterion_name, suggestion.panelist_id)
        if key in seen:
            continue

        seen.add(key)
        by_student_criterion.setdefault(
            (student_id, suggestion.criterion_name),
            [],
        ).append(suggestion)

    return by_student_criterion


def _latest_audits(
    db: DBSession,
    session_id: str,
) -> dict[tuple[str, str, str], ScoreAuditLog]:
    audits = (
        db.query(ScoreAuditLog)
        .filter(ScoreAuditLog.session_id == session_id)
        .order_by(ScoreAuditLog.logged_at.asc())
        .all()
    )
    latest_by_criterion: dict[tuple[str, str, str], ScoreAuditLog] = {}

    for audit in audits:
        criteria = _audit_criteria(audit)
        if not criteria:
            continue

        for criterion_name in criteria:
            latest_by_criterion[(str(audit.student_id), str(audit.panelist_id), str(criterion_name))] = audit

    return latest_by_criterion


def _audit_criteria(audit: ScoreAuditLog) -> list[str]:
    payload = _parse_audit_payload(audit.payload_json)
    criteria: list[str] = []
    seen: set[str] = set()

    def add_criterion(value):
        if value is None:
            return
        criterion_name = str(value)
        if criterion_name and criterion_name not in seen:
            seen.add(criterion_name)
            criteria.append(criterion_name)

    if isinstance(payload, dict):
        add_criterion(payload.get("criterion"))
        add_criterion(payload.get("criterion_name"))
        return criteria

    if isinstance(payload, list):
        for item in payload:
            if not isinstance(item, dict):
                continue
            add_criterion(item.get("criterion"))
            add_criterion(item.get("criterion_name"))

    return criteria


def _criteria_for_student(
    *,
    rubric_criteria: list[dict],
    score_map: dict[tuple[str, str, str], ConsolidatedScore],
    student_id: str,
) -> list[dict]:
    criteria_by_name = {
        criterion["criterion_name"]: criterion
        for criterion in rubric_criteria
    }

    for score_student_id, _, criterion_name in score_map:
        if score_student_id != student_id or criterion_name in criteria_by_name:
            continue

        criteria_by_name[criterion_name] = {
            "criterion_id": _criterion_id_from_name(criterion_name),
            "criterion_name": criterion_name,
        }

    return list(criteria_by_name.values())


def _completed_panelists(
    *,
    criteria: list[str],
    panelists: list[dict],
    score_map: dict[tuple[str, str, str], ConsolidatedScore],
    student_id: str,
) -> set[str]:
    completed_panelists = set()
    for panelist in panelists:
        panelist_id = panelist["panelist_id"]
        has_all_scores = bool(criteria) and all(
            (student_id, panelist_id, criterion_name) in score_map
            for criterion_name in criteria
        )
        if has_all_scores:
            completed_panelists.add(panelist_id)

    return completed_panelists


def _panelist_score_projection(
    *,
    criterion_name: str,
    panelist: dict,
    panelist_score_map: dict[tuple[str, str, str], PanelistScore],
    score_map: dict[tuple[str, str, str], ConsolidatedScore],
    audit_map: dict[tuple[str, str, str], ScoreAuditLog],
    student_id: str,
) -> ReportPanelistScore:
    panelist_id = panelist["panelist_id"]
    key = (student_id, panelist_id, criterion_name)
    consolidated_score = score_map.get(key)
    panelist_score = panelist_score_map.get(key)
    audit = audit_map.get((student_id, panelist_id, criterion_name))

    return ReportPanelistScore(
        panelist_id=panelist_id,
        panelist_name=panelist["name"],
        submission_state=SUBMITTED if consolidated_score else PENDING,
        final_score=consolidated_score.final_score if consolidated_score else None,
        reason=(consolidated_score.source_score.reason if consolidated_score and getattr(consolidated_score, "source_score", None) else None),
        suggestion_score=panelist_score.suggestion_score if panelist_score else None,
        override_flag=panelist_score.override_flag if panelist_score else None,
        submitted_at=consolidated_score.submitted_at if consolidated_score else None,
        audit=_audit_projection(audit) if audit else None,
    )


def _suggestion_projection(suggestion: ScoreSuggestion) -> ReportSuggestionInfo:
    return ReportSuggestionInfo(
        criterion_id=suggestion.criterion_id,
        criterion_name=suggestion.criterion_name,
        panelist_id=str(suggestion.panelist_id),
        score=suggestion.score,
        is_insufficient=suggestion.is_insufficient,
        generated_at=suggestion.generated_at,
    )


def _audit_projection(audit: ScoreAuditLog) -> ReportAuditInfo:
    return ReportAuditInfo(
        action=audit.action,
        logged_at=audit.logged_at,
        payload=_parse_audit_payload(audit.payload_json),
    )


def _parse_audit_payload(payload_json: str):
    try:
        return json.loads(payload_json)
    except json.JSONDecodeError:
        return payload_json


def _criterion_id_from_name(criterion_name: str) -> str:
    return criterion_name.lower().replace(" ", "-")


def _summary_csv_rows(summary: ConsolidatedReportSummary) -> list[dict[str, object]]:
    rows = []
    for student in summary.students:
        for criterion in student.criteria:
            latest_suggestion = criterion.suggestions[0] if criterion.suggestions else None
            for panelist_score in criterion.panelist_scores:
                rows.append(
                    {
                        "session_id": summary.session.session_id,
                        "session_title": summary.session.title,
                        "session_status": summary.session.status,
                        "student_id": student.student_id,
                        "student_name": student.name,
                        "defense_order": student.defense_order,
                        "criterion_id": criterion.criterion_id,
                        "criterion_name": criterion.criterion_name,
                        "panelist_id": panelist_score.panelist_id,
                        "panelist_name": panelist_score.panelist_name,
                        "submission_state": panelist_score.submission_state,
                        "final_score": _csv_value(panelist_score.final_score),
                        "reason": _csv_reason(panelist_score.reason),
                        "suggestion_score": _csv_value(panelist_score.suggestion_score),
                        "override_flag": _csv_value(panelist_score.override_flag),
                        "submitted_at": _csv_value(panelist_score.submitted_at),
                        "latest_suggestion_score": _csv_value(
                            latest_suggestion.score if latest_suggestion else None
                        ),
                        "latest_suggestion_insufficient": _csv_value(
                            latest_suggestion.is_insufficient
                            if latest_suggestion
                            else None
                        ),
                        "latest_suggestion_generated_at": _csv_value(
                            latest_suggestion.generated_at
                            if latest_suggestion
                            else None
                        ),
                        "latest_audit_action": _csv_value(
                            panelist_score.audit.action
                            if panelist_score.audit
                            else None
                        ),
                        "latest_audit_at": _csv_value(
                            panelist_score.audit.logged_at
                            if panelist_score.audit
                            else None
                        ),
                    }
                )

    return rows


def _csv_value(value):
    if value is None:
        return ""
    if hasattr(value, "isoformat"):
        return value.isoformat()
    return value


def _csv_reason(value):
    if not value:
        return ""
    return "'" + value if value.lstrip().startswith(("=", "+", "-", "@")) else value
