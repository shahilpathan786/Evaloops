
import math
import re
import string


def normalize_text(
    text: str,
    lowercase: bool = True,
    remove_punctuation: bool = False,
) -> str:
    """
    Normalize text before calculating evaluation metrics.
    """

    if not isinstance(text, str):
        raise TypeError("Input must be a string")

    if lowercase:
        text = text.lower()

    if remove_punctuation:
        text = text.translate(
            str.maketrans("", "", string.punctuation)
        )

    # Remove extra whitespace
    text = re.sub(r"\s+", " ", text).strip()

    return text


def validate_score(score: float) -> float:
    """
    Ensure that a metric score is a valid value between 0 and 1.
    """

    if isinstance(score, bool):
        raise ValueError("Score must be numeric, not boolean")

    score = float(score)

    if not math.isfinite(score):
        raise ValueError("Score must be finite")

    if not 0.0 <= score <= 1.0:
        raise ValueError("Score must be between 0 and 1")

    return score


def build_score_payload(scores: dict[str, float]) -> dict[str, float]:
    """
    Validate and prepare scores for JSONB persistence.
    """

    if not isinstance(scores, dict):
        raise TypeError("Scores must be a dictionary")

    validated_scores = {}

    for metric_name, score in scores.items():

        if not isinstance(metric_name, str) or not metric_name.strip():
            raise ValueError("Metric names must be non-empty strings")

        validated_scores[metric_name] = validate_score(score)

    return validated_scores
