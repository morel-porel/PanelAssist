"""Persist ordered rubric criteria; NULL preserves legacy default behavior."""
from alembic import op
import sqlalchemy as sa

revision = "c193f7a42d60"
down_revision = "b827ea6f1042"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("rubrics", sa.Column("criteria", sa.JSON(none_as_null=True), nullable=True))


def downgrade():
    op.drop_column("rubrics", "criteria")
