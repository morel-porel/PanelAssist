from functools import lru_cache

import spacy

from app.schemas.score_suggestion import ScoreSuggestion


TECH_KEYWORDS = [
    "algorithm",
    "model",
    "system",
    "database",
    "architecture",
    "framework",
    "interface",
    "module",
    "implementation",
    "methodology",
    "analysis",
    "pipeline",
    "validation",
    "deployment",
    "integration",
]

CONNECTORS = [
    "therefore",
    "however",
    "furthermore",
    "because",
    "thus",
    "consequently",
    "in addition",
    "as a result",
    "for example",
    "in conclusion",
]

MIN_WORDS_FOR_SCORING = 30


@lru_cache(maxsize=1)
def _get_nlp():
    try:
        nlp = spacy.load("en_core_web_sm")
    except OSError:
        nlp = spacy.blank("en")

    if "parser" not in nlp.pipe_names and "senter" not in nlp.pipe_names and "sentencizer" not in nlp.pipe_names:
        nlp.add_pipe("sentencizer")

    return nlp


def isSufficient(text: str) -> bool:
    return len(text.split()) >= MIN_WORDS_FOR_SCORING


def analyzeTranscript(text: str, criteria: list[dict]) -> list[ScoreSuggestion]:
    supported_names = {"clarity", "pacing", "technical vocabulary use", "coherence"}
    criteria = [c for c in criteria if str(c["criterion_name"]).strip().lower() in supported_names]
    if not criteria:
        return []
    if not isSufficient(text):
        return [
            ScoreSuggestion(
                criterion_id=str(criterion["criterion_id"]),
                criterion_name=str(criterion["criterion_name"]),
                score=None,
                is_insufficient=True,
            )
            for criterion in criteria
        ]

    doc = _get_nlp()(text)
    sentences = list(doc.sents)
    num_sentences = max(len(sentences), 1)
    total_words = len([token for token in doc if not token.is_space and not token.is_punct])
    avg_words_per_sentence = total_words / num_sentences
    keyword_count = sum(1 for token in doc if token.text.lower() in TECH_KEYWORDS)
    text_lower = text.lower()
    connector_count = sum(1 for connector in CONNECTORS if connector in text_lower)

    suggestions = []
    for criterion in criteria:
        criterion_id = str(criterion["criterion_id"])
        criterion_name = str(criterion["criterion_name"])
        scale_min = float(criterion["scale_min"])
        scale_max = float(criterion["scale_max"])
        normalized_name = criterion_name.strip().lower()

        if normalized_name == "clarity":
            score = round(num_sentences / 3)
        elif normalized_name == "pacing":
            score = _score_pacing(avg_words_per_sentence, scale_min, scale_max)
        elif normalized_name == "technical vocabulary use":
            score = scale_min + keyword_count
        elif normalized_name == "coherence":
            score = scale_min + connector_count
        else:
            continue  # Unsupported criteria remain manual-only.

        suggestions.append(
            ScoreSuggestion(
                criterion_id=criterion_id,
                criterion_name=criterion_name,
                score=float(_clamp(score, scale_min, scale_max)),
                is_insufficient=False,
            )
        )

    return suggestions


def persist_suggestion(
    suggestion,
    session_id,
    student_id,
    panelist_id,
    transcript_snapshot,
    db,
):
    # Database insert is intentionally deferred until PostgreSQL is verified.
    pass


def _score_pacing(avg_words_per_sentence: float, scale_min: float, scale_max: float) -> float:
    if 10 <= avg_words_per_sentence <= 20:
        return scale_max
    if 7 <= avg_words_per_sentence < 10 or 20 < avg_words_per_sentence <= 25:
        return scale_max - 1
    return scale_min


def _clamp(value: float, scale_min: float, scale_max: float) -> float:
    return min(scale_max, max(scale_min, value))
