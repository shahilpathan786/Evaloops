
from app.evaluation.metrics import (
    normalize_text,
    validate_score,
    build_score_payload,
    exact_match,
    token_f1,
    rouge_l,
    bleu_score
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

# Test Exact Match
assert exact_match("Paris", "Paris") == 1.0
assert exact_match("Paris", "London") == 0.0

assert exact_match(
    "Machine Learning",
    "machine learning"
) == 1.0

assert exact_match(
    "Hello, World!",
    "hello world"
) == 1.0


# Test Token F1
assert token_f1("AI is useful", "AI is useful") == 1.0

assert token_f1("AI is useful", "Hello world") == 0.0

assert token_f1("", "") == 1.0

assert token_f1("AI", "") == 0.0

# Partial overlap
score = token_f1(
    "Machine learning is a subset of AI",
    "Machine learning is part of AI"
)

assert 0 < score < 1

print("EXACT MATCH AND TOKEN F1 TESTS PASSED!")


# Test ROUGE-L
assert rouge_l("the cat sat", "the cat sat") == 1.0

assert rouge_l("the cat", "hello world") == 0.0

assert rouge_l("", "") == 1.0

assert rouge_l("AI is useful", "") == 0.0

# Partial overlap
score = rouge_l(
    "the cat sat on the mat",
    "the cat is on mat"
)

assert 0 < score < 1

print("ROUGE-L TESTS PASSED!")


# Test BLEU
assert bleu_score(
    "machine learning is useful",
    "machine learning is useful"
) == 1.0

assert bleu_score("", "") == 1.0

assert bleu_score("machine learning", "") == 0.0

assert 0 < bleu_score(
    "machine learning is useful",
    "machine learning is helpful"
) < 1

# Test brevity penalty
short_score = bleu_score(
    "machine learning is useful",
    "machine learning"
)

longer_score = bleu_score(
    "machine learning is useful",
    "machine learning is useful"
)

assert short_score < longer_score

print("BLEU SCORE TESTS PASSED!")


