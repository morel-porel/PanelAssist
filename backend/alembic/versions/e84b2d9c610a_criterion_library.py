"""Reusable criteria; historical rubric JSON and session links are unchanged."""
from alembic import op
import sqlalchemy as sa

revision = 'e84b2d9c610a'
down_revision = 'd72a9c4e813b'
branch_labels = None
depends_on = None


def upgrade():
    op.create_table('criterion_library',
        sa.Column('criterion_id', sa.String(), primary_key=True),
        sa.Column('created_by', sa.String(), sa.ForeignKey('users.user_id'), nullable=False),
        sa.Column('criterion_name', sa.String(100), nullable=False),
        sa.Column('normalized_name', sa.String(300), nullable=False),
        sa.Column('description', sa.String(2000), nullable=False),
        sa.Column('category', sa.String(50), nullable=False),
        sa.Column('scoring_strategy', sa.String(50), nullable=False, server_default='manual_only'),
        sa.CheckConstraint("scoring_strategy IN ('manual_only', 'sentence_count', 'technical_terms', 'connective_phrases')", name='ck_criterion_strategy'),
        sa.UniqueConstraint('created_by', 'normalized_name', name='uq_criterion_owner_name'))


def downgrade():
    op.drop_table('criterion_library')
