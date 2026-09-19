# backend/app/models/consolidated_score.py
import uuid

from sqlalchemy import Column, Float, String, TIMESTAMP, UniqueConstraint, ForeignKey
from sqlalchemy.orm import relationship

from app.db.database import Base


class ConsolidatedScore(Base):
    __tablename__ = "consolidated_scores"
    __table_args__ = (
        UniqueConstraint(
            "session_id",
            "student_id",
            "panelist_id",
            "criterion",
            name="uq_consolidated_scores_submission_criterion",
        ),
    )

    consolidation_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, nullable=False, index=True)
    student_id = Column(String, nullable=False, index=True)
    panelist_id = Column(String, nullable=False)
    criterion = Column(String(100), nullable=False)
    final_score = Column(Float, nullable=False)
    source_score_id = Column(String, ForeignKey("panelist_scores.score_id"), nullable=True)
    source_score = relationship("PanelistScore")
    submitted_at = Column(TIMESTAMP, nullable=False)
