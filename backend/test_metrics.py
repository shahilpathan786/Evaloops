
from app.evaluation.metrics import (
    normalize_text,
    validate_score,
    build_score_payload,
)

# Test normalization
assert normalize_text("  HELLO   WORLD!  ") == "hello world!"

assert normalize_text(
    "Hello, World!",
    remove_punctuation=True
) == "hello world"

# Test score validation
assert validate_score(0.85) == 0.85
assert validate_score(1) == 1.0
assert validate_score(0) == 0.0

# Test score payload
scores = build_score_payload({
    "accuracy": 0.85,
    "relevance": 0.92,
})

assert scores["accuracy"] == 0.85
assert scores["relevance"] == 0.92

print("ALL METRIC FOUNDATION TESTS PASSED!")
