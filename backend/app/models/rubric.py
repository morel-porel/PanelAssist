# backend/app/models/rubric.py
import uuid
from sqlalchemy import Column, String, Boolean, TIMESTAMP, ForeignKey, func, JSON
from app.db.database import Base


class Rubric(Base):
    __tablename__ = "rubrics"

    rubric_id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    name = Column(String(255), nullable=False)
    is_template = Column(Boolean, default=False)
    session_id = Column(String, nullable=True)  
    created_by = Column(String, ForeignKey("users.user_id"), nullable=True)
    created_at = Column(TIMESTAMP, server_default=func.now(), nullable=False)
    # SQL NULL denotes a legacy rubric; an empty array is invalid, not a fallback.
    criteria = Column(JSON(none_as_null=True), nullable=True)


DEFAULT_RUBRIC_CRITERIA = [
    {
        "criterion_id": "clarity",
        "criterion_name": "Clarity",
        "description": "The response is understandable, direct, and easy for panelists to follow.",
        "scale_min": 1,
        "scale_max": 5,
        "descriptors": {
            "1": "Unclear response with frequent ambiguity or missing explanation.",
            "2": "Partly understandable response with several unclear points.",
            "3": "Generally understandable response with some lapses in clarity.",
            "4": "Clear response with minor areas that could be explained better.",
            "5": "Consistently clear, precise, and easy to understand.",
        },
    },
    {
        "criterion_id": "pacing",
        "criterion_name": "Pacing",
        "description": "The response is delivered at a steady pace that supports comprehension.",
        "scale_min": 1,
        "scale_max": 5,
        "descriptors": {
            "1": "Very difficult to follow because delivery is too rushed, too slow, or frequently disrupted.",
            "2": "Noticeably uneven pacing that makes parts of the response hard to follow.",
            "3": "Mostly acceptable pacing with occasional rushed, slow, or hesitant sections.",
            "4": "Steady pacing with minor delivery issues.",
            "5": "Consistently well-paced and easy to follow.",
        },
    },
    {
        "criterion_id": "technical-vocabulary-use",
        "criterion_name": "Technical Vocabulary Use",
        "description": "The response uses appropriate technical terms accurately and meaningfully.",
        "scale_min": 1,
        "scale_max": 5,
        "descriptors": {
            "1": "Technical terms are missing, incorrect, or used in a way that weakens the answer.",
            "2": "Limited or inconsistent use of relevant technical terms.",
            "3": "Adequate technical vocabulary with some missed opportunities or imprecision.",
            "4": "Appropriate and mostly accurate use of technical vocabulary.",
            "5": "Strong, accurate, and context-aware use of technical vocabulary.",
        },
    },
    {
        "criterion_id": "coherence",
        "criterion_name": "Coherence",
        "description": "The response is logically organized and connects ideas in a way that supports the answer.",
        "scale_min": 1,
        "scale_max": 5,
        "descriptors": {
            "1": "Ideas are disconnected or difficult to relate to the question.",
            "2": "Some organization is present, but the flow is weak or confusing.",
            "3": "Mostly coherent response with occasional gaps or abrupt transitions.",
            "4": "Logical and connected response with minor flow issues.",
            "5": "Well-organized response with clear links between ideas.",
        },
    },
]

DEFAULT_RUBRIC_TEMPLATE = {
    "rubric_id": "default-defense-rubric",
    "name": "Standard Defense Rubric",
    "is_template": True,
    "criteria": DEFAULT_RUBRIC_CRITERIA,
}

# Only the trusted legacy default is assigned these capabilities. Persisted
# custom JSON without a strategy stays manual-only, regardless of its name/ID.
for _criterion in DEFAULT_RUBRIC_CRITERIA:
    _criterion['category'] = 'Presentation / Communication'
    _criterion['scoring_strategy'] = {
        'clarity': 'sentence_count',
        'technical-vocabulary-use': 'technical_terms',
        'coherence': 'connective_phrases',
    }.get(_criterion['criterion_id'], 'manual_only')

MIN_RUBRIC_CRITERIA = 1
