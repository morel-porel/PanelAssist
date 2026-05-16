# backend/app/models/__init__.py
from app.models.user import User
from app.models.rubric import Rubric
from app.models.session import Session, SessionPanelist
from app.models.student import Student
from app.models.transcript import TranscriptSegment #added this for Task 2.1
from app.models.panelist_score import PanelistScore      # Task 4.2
from app.models.score_audit_log import ScoreAuditLog     # Task 4.2