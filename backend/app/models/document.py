import uuid
from datetime import datetime

from sqlalchemy import Column, DateTime, ForeignKey, Integer, String, Text
from sqlalchemy.orm import relationship

from app.db.database import Base


class StudentDocument(Base):
    __tablename__ = "student_documents"

    doc_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String, nullable=False, index=True)
    student_id = Column(String, nullable=True, index=True)
    original_filename = Column(String(255), nullable=False)
    file_path = Column(String, nullable=False)
    indexing_status = Column(String(30), nullable=False, default="pending")
    failure_reason = Column(Text, nullable=True)
    uploaded_at = Column(DateTime, nullable=False, default=datetime.utcnow)
    indexed_at = Column(DateTime, nullable=True)

    chunks = relationship(
        "DocumentChunk",
        back_populates="document",
        cascade="all, delete-orphan",
    )


class DocumentChunk(Base):
    __tablename__ = "document_chunks"

    chunk_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    doc_id = Column(String, ForeignKey("student_documents.doc_id"), nullable=False)
    text = Column(Text, nullable=False)
    section_label = Column(String(255), nullable=True)
    page_number = Column(Integer, nullable=False)
    chunk_sequence = Column(Integer, nullable=False)

    document = relationship("StudentDocument", back_populates="chunks")
