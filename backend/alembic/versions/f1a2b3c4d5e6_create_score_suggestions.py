"""Create persisted score suggestions."""
from alembic import op
import sqlalchemy as sa


revision = "f1a2b3c4d5e6"
down_revision = "e84b2d9c610a"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "score_suggestions",
        sa.Column("suggestion_id", sa.String(), nullable=False),
        sa.Column("session_id", sa.String(), nullable=False),
        sa.Column("student_id", sa.String(), nullable=False),
        sa.Column("panelist_id", sa.String(), nullable=False),
        sa.Column("criterion_id", sa.String(), nullable=False),
        sa.Column("criterion_name", sa.String(length=100), nullable=False),
        sa.Column("score", sa.Float(), nullable=True),
        sa.Column("is_insufficient", sa.Boolean(), nullable=False),
        sa.Column("transcript_snapshot", sa.Text(), nullable=False),
        sa.Column("generated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["session_id"], ["sessions.session_id"]),
        sa.ForeignKeyConstraint(["student_id"], ["students.student_id"]),
        sa.ForeignKeyConstraint(["panelist_id"], ["users.user_id"]),
        sa.PrimaryKeyConstraint("suggestion_id"),
    )


def downgrade():
    op.drop_table("score_suggestions")
