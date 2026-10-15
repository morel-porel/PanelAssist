from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
import os
from dotenv import load_dotenv
from app.db.database import Base  # Base lives here now

load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Import all models here so Alembic autogenerate can detect them
from app.models.user import User                         # noqa: E402, F401
from app.models.rubric import Rubric                     # noqa: E402, F401
from app.models.criterion import Criterion               # noqa: E402, F401
from app.models.session import Session, SessionPanelist  # noqa: E402, F401
from app.models.student import Student                   # noqa: E402, F401
from app.models.transcript import TranscriptSegment     # noqa: E402, F401  
from app.models.score import PanelistScore, ScoreAuditLog  # noqa: E402, F401
from app.models.consolidated_score import ConsolidatedScore  # noqa: E402, F401
from app.models.document import StudentDocument, DocumentChunk  # noqa: E402, F401
from app.models.retrieval_log import RetrievalLog        # noqa: E402, F401
from app.models.score_suggestion import ScoreSuggestion  # noqa: E402, F401
