"""add consolidated_scores table

Revision ID: f4d4c2b13b3d
Revises: 42cfc8be5387
Create Date: 2026-05-23 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = "f4d4c2b13b3d"
down_revision: Union[str, Sequence[str], None] = "42cfc8be5387"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.create_table(
        "consolidated_scores",
        sa.Column("consolidation_id", sa.String(), nullable=False),
        sa.Column("session_id", sa.String(), nullable=False),
        sa.Column("student_id", sa.String(), nullable=False),
        sa.Column("panelist_id", sa.String(), nullable=False),
        sa.Column("criterion", sa.String(length=100), nullable=False),
        sa.Column("final_score", sa.Float(), nullable=False),
        sa.Column("submitted_at", sa.TIMESTAMP(), nullable=False),
        sa.PrimaryKeyConstraint("consolidation_id"),
        sa.UniqueConstraint(
            "session_id",
            "student_id",
            "panelist_id",
            "criterion",
            name="uq_consolidated_scores_submission_criterion",
        ),
    )
    op.create_index(
        op.f("ix_consolidated_scores_session_id"),
        "consolidated_scores",
        ["session_id"],
        unique=False,
    )
    op.create_index(
        op.f("ix_consolidated_scores_student_id"),
        "consolidated_scores",
        ["student_id"],
        unique=False,
    )


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_index(
        op.f("ix_consolidated_scores_student_id"),
        table_name="consolidated_scores",
    )
    op.drop_index(
        op.f("ix_consolidated_scores_session_id"),
        table_name="consolidated_scores",
    )
    op.drop_table("consolidated_scores")
