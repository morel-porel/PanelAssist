"""Criterion reasoning and individual session panelist credentials.

Legacy scores remain nullable; legacy panelists must be issued a private code.
"""
from alembic import op
import sqlalchemy as sa

revision = "d72a9c4e813b"
down_revision = "c193f7a42d60"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("panelist_scores", sa.Column("reason", sa.String(1000), nullable=True))
    with op.batch_alter_table("consolidated_scores") as batch:
        batch.add_column(sa.Column("source_score_id", sa.String(), nullable=True))
        batch.create_foreign_key("fk_consolidation_source_score", "panelist_scores", ["source_score_id"], ["score_id"])
    op.add_column("session_panelists", sa.Column("credential_hash", sa.String(64), nullable=True))
    op.add_column("session_panelists", sa.Column("credential_version", sa.Integer(), nullable=False, server_default="0"))


def downgrade():
    op.drop_column("session_panelists", "credential_version")
    op.drop_column("session_panelists", "credential_hash")
    with op.batch_alter_table("consolidated_scores") as batch:
        batch.drop_constraint("fk_consolidation_source_score", type_="foreignkey")
        batch.drop_column("source_score_id")
    op.drop_column("panelist_scores", "reason")
