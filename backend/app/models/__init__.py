# backend/app/models/__init__.py
from app.models.user import User
from app.models.rubric import Rubric
from app.models.session import Session, SessionPanelist
from app.models.student import Student
from app.models.transcript import TranscriptSegment #added this for Task 2.1
from app.models.score import PanelistScore, ScoreAuditLog #added this for Task 4.1
from app.models.consolidated_score import ConsolidatedScore
from app.models.document import StudentDocument, DocumentChunk
from app.models.retrieval_log import RetrievalLog  # added for Task Tx2.3-A
