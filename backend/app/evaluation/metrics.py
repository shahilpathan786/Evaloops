
import math
import re
import string
from collections import Counter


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


def exact_match(expected: str, actual: str) -> float:
    """
    Calculate Exact Match between expected and actual answers.
    """

    expected = normalize_text(
        expected,
        lowercase=True,
        remove_punctuation=True,
    )

    actual = normalize_text(
        actual,
        lowercase=True,
        remove_punctuation=True,
    )

    return validate_score(float(expected == actual))


def token_f1(expected: str, actual: str) -> float:
    """
    Calculate token-level F1 score between expected and actual answers.
    """

    expected = normalize_text(
        expected,
        lowercase=True,
        remove_punctuation=True,
    )

    actual = normalize_text(
        actual,
        lowercase=True,
        remove_punctuation=True,
    )

    expected_tokens = expected.split()
    actual_tokens = actual.split()

    # Handle empty answers
    if not expected_tokens and not actual_tokens:
        return 1.0

    if not expected_tokens or not actual_tokens:
        return 0.0

    # Count token frequencies
    expected_counter = Counter(expected_tokens)
    actual_counter = Counter(actual_tokens)

    # Count overlapping tokens (including duplicate occurrences)
    common_tokens = expected_counter & actual_counter
    true_positives = sum(common_tokens.values())

    precision = true_positives / len(actual_tokens)
    recall = true_positives / len(expected_tokens)

    if precision + recall == 0:
        return 0.0

    f1 = 2 * (precision * recall) / (precision + recall)

    return validate_score(f1)


def rouge_l(expected: str, actual: str) -> float:
    """
    Calculate ROUGE-L using the longest common subsequence.
    """

    expected = normalize_text(
        expected,
        lowercase=True,
        remove_punctuation=True,
    ).split()

    actual = normalize_text(
        actual,
        lowercase=True,
        remove_punctuation=True,
    ).split()

    if not expected and not actual:
        return 1.0

    if not expected or not actual:
        return 0.0

    # Calculate LCS using dynamic programming
    previous = [0] * (len(actual) + 1)

    for expected_token in expected:
        current = [0] * (len(actual) + 1)

        for j, actual_token in enumerate(actual, start=1):
            if expected_token == actual_token:
                current[j] = previous[j - 1] + 1
            else:
                current[j] = max(
                    previous[j],
                    current[j - 1],
                )

        previous = current

    lcs_length = previous[-1]

    precision = lcs_length / len(actual)
    recall = lcs_length / len(expected)

    if precision + recall == 0:
        return 0.0

    f1 = 2 * precision * recall / (precision + recall)

    return validate_score(f1)

