import re
import time
from collections import defaultdict, deque
from difflib import SequenceMatcher


MIN_CLAIM_CHARACTERS = 35
MIN_CLAIM_WORDS = 7
RECENT_CLAIM_TTL_SECONDS = 90
RECENT_CLAIM_LIMIT = 12

_NON_CLAIM_PHRASES = {
    "can you repeat the question",
    "good morning",
    "good morning everyone",
    "next slide please",
    "thank you",
    "thank you very much",
}

_CLAIM_SIGNALS = (
    "based on",
    "because",
    "compared",
    "dataset",
    "we implemented",
    "we propose",
    "we selected",
    "we used",
)

_CLAIM_VERB_STEMS = (
    "achiev",
    "allow",
    "contain",
    "demonstrat",
    "improv",
    "increas",
    "maintain",
    "perform",
    "reduc",
    "result",
    "select",
    "show",
    "use",
)

_NUMBER_WORDS = {
    "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten",
    "hundred", "thousand", "million", "percent", "percentage",
}


def _normalize(text: str) -> str:
    return " ".join(re.findall(r"[a-z0-9]+", text.lower()))


class ClaimDetectionService:
    """Lightweight candidate detection; it does not judge truth or scoring."""

    def __init__(self) -> None:
        self._recent: dict[tuple[str, str, str], deque[tuple[float, str]]] = defaultdict(
            lambda: deque(maxlen=RECENT_CLAIM_LIMIT)
        )

    def is_claim_candidate(self, text: str) -> bool:
        normalized = _normalize(text)
        words = normalized.split()

        if (
            len(normalized) < MIN_CLAIM_CHARACTERS
            or len(words) < MIN_CLAIM_WORDS
            or normalized in _NON_CLAIM_PHRASES
        ):
            return False

        has_number = bool(re.search(r"\b\d+(?:\.\d+)?\b", normalized)) or bool(
            _NUMBER_WORDS.intersection(words)
        )
        has_signal = any(signal in normalized for signal in _CLAIM_SIGNALS) or any(
            word.startswith(stem)
            for word in words
            for stem in _CLAIM_VERB_STEMS
        )
        has_comparison = any(
            phrase in normalized
            for phrase in ("more than", "less than", "better than", "higher than", "lower than")
        )
        return has_number or has_signal or has_comparison

    def should_trigger(
        self,
        session_id: str,
        student_id: str,
        text: str,
        panelist_id: str = "",
    ) -> bool:
        if not self.is_claim_candidate(text):
            return False

        normalized = _normalize(text)
        now = time.monotonic()
        # Panelist scope avoids one panelist suppressing another panelist's
        # evidence event when both receive the same defense audio.
        key = (session_id, student_id, panelist_id)
        recent = self._recent[key]

        while recent and now - recent[0][0] > RECENT_CLAIM_TTL_SECONDS:
            recent.popleft()

        duplicate = any(
            normalized == previous
            or SequenceMatcher(None, normalized, previous).ratio() >= 0.9
            for _, previous in recent
        )
        if duplicate:
            return False

        recent.append((now, normalized))
        return True

    def clear(self) -> None:
        self._recent.clear()


claim_detection_service = ClaimDetectionService()
