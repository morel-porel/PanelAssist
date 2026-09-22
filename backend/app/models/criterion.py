"""Reusable administrator criteria; session definitions remain rubric JSON snapshots."""
import uuid
from sqlalchemy import CheckConstraint, Column, ForeignKey, String, UniqueConstraint
from app.db.database import Base


class Criterion(Base):
    __tablename__ = 'criterion_library'
    __table_args__ = (
        UniqueConstraint('created_by', 'normalized_name', name='uq_criterion_owner_name'),
        CheckConstraint("scoring_strategy IN ('manual_only', 'sentence_count', 'technical_terms', 'connective_phrases')", name='ck_criterion_strategy'),
    )
    criterion_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    created_by = Column(String, ForeignKey('users.user_id'), nullable=False)
    criterion_name = Column(String(100), nullable=False)
    normalized_name = Column(String(300), nullable=False)
    description = Column(String(2000), nullable=False, default='')
    category = Column(String(50), nullable=False)
    # Only trusted provisioning may assign an approved strategy; public creation
    # accepts no automation field. A display name never grants a capability.
    scoring_strategy = Column(String(50), nullable=False, default='manual_only', server_default='manual_only')
