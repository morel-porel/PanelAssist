"""require student attribution for scores

Revision ID: b827ea6f1042
Revises: acdd08057d9f
Create Date: 2026-08-30 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "b827ea6f1042"
down_revision: Union[str, Sequence[str], None] = "acdd08057d9f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # A null row can be repaired safely only when its session has exactly one
    # student. Ambiguous legacy rows abort the transaction for manual review;
    # the migration never deletes history or guesses a student's identity.
    op.execute(
        """
        UPDATE panelist_scores AS score
        SET student_id = (
            SELECT MIN(student.student_id)
            FROM students AS student
            WHERE student.session_id = score.session_id
        )
        WHERE score.student_id IS NULL
          AND 1 = (
              SELECT COUNT(*)
              FROM students AS student
              WHERE student.session_id = score.session_id
          )
        """
    )
    op.execute(
        """
        UPDATE score_audit_log AS audit
        SET student_id = (
            SELECT MIN(student.student_id)
            FROM students AS student
            WHERE student.session_id = audit.session_id
        )
        WHERE audit.student_id IS NULL
          AND 1 = (
              SELECT COUNT(*)
              FROM students AS student
              WHERE student.session_id = audit.session_id
          )
        """
    )
    op.execute(
        """
        DO $$
        BEGIN
            IF EXISTS (SELECT 1 FROM panelist_scores WHERE student_id IS NULL)
               OR EXISTS (SELECT 1 FROM score_audit_log WHERE student_id IS NULL) THEN
                RAISE EXCEPTION
                    'Cannot enforce student attribution: ambiguous legacy score rows require manual review';
            END IF;
        END $$
        """
    )

    op.alter_column(
        "panelist_scores",
        "student_id",
        existing_type=sa.String(),
        nullable=False,
    )
    op.alter_column(
        "score_audit_log",
        "student_id",
        existing_type=sa.String(),
        nullable=False,
    )


def downgrade() -> None:
    op.alter_column(
        "score_audit_log",
        "student_id",
        existing_type=sa.String(),
        nullable=True,
    )
    op.alter_column(
        "panelist_scores",
        "student_id",
        existing_type=sa.String(),
        nullable=True,
    )
