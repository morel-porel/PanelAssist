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

# Explicit, code-owned allowlist. These are advisory transcript proxies, not
# validated academic grades. Database values never select imports or code.
SCORING_STRATEGIES = {
    "sentence_count": lambda metrics, minimum: round(metrics["sentences"] / 3),
    "technical_terms": lambda metrics, minimum: minimum + metrics["keywords"],
    "connective_phrases": lambda metrics, minimum: minimum + metrics["connectors"],
}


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
    criteria = [c for c in criteria if c.get("scoring_strategy") in SCORING_STRATEGIES]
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
    keyword_count = sum(1 for token in doc if token.text.lower() in TECH_KEYWORDS)
    text_lower = text.lower()
    connector_count = sum(1 for connector in CONNECTORS if connector in text_lower)

    suggestions = []
    for criterion in criteria:
        criterion_id = str(criterion["criterion_id"])
        criterion_name = str(criterion["criterion_name"])
        scale_min = float(criterion["scale_min"])
        scale_max = float(criterion["scale_max"])
        metrics = {"sentences": num_sentences, "keywords": keyword_count, "connectors": connector_count}
        score = SCORING_STRATEGIES[criterion["scoring_strategy"]](metrics, scale_min)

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


def _clamp(value: float, scale_min: float, scale_max: float) -> float:
    return min(scale_max, max(scale_min, value))
