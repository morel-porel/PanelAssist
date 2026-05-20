"""add student documents and document chunks

Revision ID: a71c9d2e8f10
Revises: d9138ef2f8b3
Create Date: 2026-05-19 00:00:00.000000

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


revision: str = "a71c9d2e8f10"
down_revision: Union[str, Sequence[str], None] = "d9138ef2f8b3"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.create_table(
        "student_documents",
        sa.Column("doc_id", sa.String(), nullable=False),
        sa.Column("session_id", sa.String(), nullable=False),
        sa.Column("student_id", sa.String(), nullable=True),
        sa.Column("original_filename", sa.String(length=255), nullable=False),
        sa.Column("file_path", sa.String(), nullable=False),
        sa.Column("indexing_status", sa.String(length=30), nullable=False),
        sa.Column("failure_reason", sa.Text(), nullable=True),
        sa.Column("uploaded_at", sa.DateTime(), nullable=False),
        sa.Column("indexed_at", sa.DateTime(), nullable=True),
        sa.PrimaryKeyConstraint("doc_id"),
    )
    op.create_index(
        "ix_student_documents_session_id",
        "student_documents",
        ["session_id"],
        unique=False,
    )
    op.create_index(
        "ix_student_documents_student_id",
        "student_documents",
        ["student_id"],
        unique=False,
    )

    op.create_table(
        "document_chunks",
        sa.Column("chunk_id", sa.String(), nullable=False),
        sa.Column("doc_id", sa.String(), nullable=False),
        sa.Column("text", sa.Text(), nullable=False),
        sa.Column("section_label", sa.String(length=255), nullable=True),
        sa.Column("page_number", sa.Integer(), nullable=False),
        sa.Column("chunk_sequence", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["doc_id"], ["student_documents.doc_id"]),
        sa.PrimaryKeyConstraint("chunk_id"),
    )


def downgrade() -> None:
    op.drop_table("document_chunks")
    op.drop_index("ix_student_documents_student_id", table_name="student_documents")
    op.drop_index("ix_student_documents_session_id", table_name="student_documents")
    op.drop_table("student_documents")
