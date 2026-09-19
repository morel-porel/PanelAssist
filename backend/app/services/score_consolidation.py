# backend/app/services/score_consolidation.py
from datetime import datetime, timezone
from typing import Iterable

from sqlalchemy import func
from sqlalchemy.orm import Session as DBSession

from app.models.consolidated_score import ConsolidatedScore
from app.models.session import SessionPanelist
from app.services.session_repository import SessionRepository
from app.schemas.consolidation import (
    ConsolidationCriterionView,
    ConsolidationPanelistScore,
    ConsolidationView,
)


class ScoreConsolidationEngine:
    @staticmethod
    def consolidate_scores(
        db: DBSession,
        session_id: str,
        student_id: str,
        panelist_id: str,
        submitted_scores: Iterable,
        source_score_ids: dict | None = None,
    ) -> ConsolidationView:
        submitted_at = datetime.now(timezone.utc)
        score_items = list(submitted_scores)

        criteria = [ScoreConsolidationEngine._criterion(score) for score in score_items]
        existing_scores = (
            db.query(ConsolidatedScore)
            .filter(
                ConsolidatedScore.session_id == session_id,
                ConsolidatedScore.student_id == student_id,
                ConsolidatedScore.panelist_id == panelist_id,
                ConsolidatedScore.criterion.in_(criteria),
            )
            .all()
            if criteria
            else []
        )
        existing_by_criterion = {
            score.criterion: score
            for score in existing_scores
        }

        for score in score_items:
            criterion = ScoreConsolidationEngine._criterion(score)
            final_score = ScoreConsolidationEngine._final_score(score)

            consolidated_score = existing_by_criterion.get(criterion)
            if consolidated_score:
                consolidated_score.source_score_id = (source_score_ids or {}).get(criterion)
                consolidated_score.final_score = final_score
                consolidated_score.submitted_at = submitted_at
                continue

            consolidated_score = ConsolidatedScore(
                session_id=session_id,
                student_id=student_id,
                panelist_id=panelist_id,
                criterion=criterion,
                final_score=final_score,
                source_score_id=(source_score_ids or {}).get(criterion),
                submitted_at=submitted_at,
            )
            db.add(consolidated_score)
            existing_by_criterion[criterion] = consolidated_score

        db.flush()
        return ScoreConsolidationEngine.build_view(db, session_id, student_id)

    @staticmethod
    def build_view(
        db: DBSession,
        session_id: str,
        student_id: str,
    ) -> ConsolidationView:
        consolidated_scores = (
            db.query(ConsolidatedScore)
            .filter(
                ConsolidatedScore.session_id == session_id,
                ConsolidatedScore.student_id == student_id,
            )
            .order_by(
                ConsolidatedScore.criterion.asc(),
                ConsolidatedScore.panelist_id.asc(),
            )
            .all()
        )

        criteria: dict[str, list[ConsolidationPanelistScore]] = {}
        submitted_panelists: set[str] = set()

        for score in consolidated_scores:
            submitted_panelists.add(score.panelist_id)
            criteria.setdefault(score.criterion, []).append(
                ConsolidationPanelistScore(
                    panelist_id=score.panelist_id,
                    final_score=score.final_score,
                    reason=score.source_score.reason if score.source_score else None,
                )
            )

        repo = SessionRepository(db)
        session = repo.find_by_id(session_id)
        config = repo.resolve_rubric_config(session.rubric_id) if session else None
        order = {c["criterion_name"]: i for i, c in enumerate(repo.criteria_from_rubric_config(config))}
        criteria = dict(sorted(criteria.items(), key=lambda item: (order.get(item[0], len(order)), item[0])))

        total_panelists = (
            db.query(func.count(SessionPanelist.panelist_id))
            .filter(SessionPanelist.session_id == session_id)
            .scalar()
            or 0
        )

        return ConsolidationView(
            session_id=session_id,
            student_id=student_id,
            criteria=[
                ConsolidationCriterionView(criterion=criterion, scores=scores)
                for criterion, scores in criteria.items()
            ],
            submission_count=len(submitted_panelists),
            total_panelists=total_panelists,
        )

    @staticmethod
    def _criterion(score) -> str:
        return getattr(score, "criterion")

    @staticmethod
    def _final_score(score) -> float:
        if hasattr(score, "value"):
            return float(getattr(score, "value"))

        return float(getattr(score, "final_score"))
