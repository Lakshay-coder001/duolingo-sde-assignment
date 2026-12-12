"""Unit tests for the five exercise evaluators and normalizers."""

from app.models import Exercise
from app.services.exercise_engine import (
    evaluate_submitted_answer,
    normalize_type_answer,
)


def _exercise(exercise_type: str, correct: dict, options: dict | None, content: dict) -> Exercise:
    """Build an unsaved exercise row for evaluator tests."""
    return Exercise(
        lesson_id=1,
        code=f"{exercise_type}-test",
        exercise_type=exercise_type,
        prompt="prompt",
        instruction="instruction",
        explanation=None,
        correct_answer_json=correct,
        options_json=options,
        content_json=content,
        order_index=1,
    )


def test_multiple_choice_exact_choice_id() -> None:
    """Multiple choice is correct only when `choice_id` matches the key."""
    exercise = _exercise(
        "multiple_choice",
        {"choice_id": "a"},
        {
            "choices": [
                {"id": "a", "text": "Hola"},
                {"id": "b", "text": "Adiós"},
                {"id": "c", "text": "Sí"},
            ]
        },
        {"question_text": "Hello"},
    )
    assert evaluate_submitted_answer(exercise, {"choice_id": "a"}) is True
    assert evaluate_submitted_answer(exercise, {"choice_id": "b"}) is False


def test_translate_normalizes_token_case_and_space() -> None:
    """Translate accepts a case-folded, trimmed token sequence."""
    exercise = _exercise(
        "translate",
        {"accepted_tokens": [["Buenos", "días"]]},
        {"word_bank": ["Buenos", "días", "noches"]},
        {
            "source_sentence": "Good morning",
            "source_language": "English",
            "target_language": "Spanish",
        },
    )
    assert evaluate_submitted_answer(exercise, {"tokens": [" buenos ", "DÍAS"]}) is True
    assert evaluate_submitted_answer(exercise, {"tokens": ["días", "Buenos"]}) is False


def test_match_pairs_requires_exact_mapping() -> None:
    """Match pairs must equal the left_id -> right_id key exactly."""
    exercise = _exercise(
        "match_pairs",
        {"pairs": {"l1": "r1", "l2": "r2"}},
        {
            "left_items": [{"id": "l1", "text": "please"}, {"id": "l2", "text": "thanks"}],
            "right_items": [{"id": "r1", "text": "por favor"}, {"id": "r2", "text": "gracias"}],
        },
        {"instruction_hint": "Match"},
    )
    assert evaluate_submitted_answer(exercise, {"pairs": {"l1": "r1", "l2": "r2"}}) is True
    assert evaluate_submitted_answer(exercise, {"pairs": {"l1": "r2", "l2": "r1"}}) is False


def test_fill_blank_casefolds_and_strips() -> None:
    """Fill-blank compares stripped, case-folded chip text."""
    exercise = _exercise(
        "fill_blank",
        {"answer": "días"},
        {"choices": ["días", "noches"]},
        {
            "sentence_before": "Buenos ",
            "sentence_after": ".",
            "translation_hint": "Good morning.",
        },
    )
    assert evaluate_submitted_answer(exercise, {"answer": " Días "}) is True
    assert evaluate_submitted_answer(exercise, {"answer": "noches"}) is False


def test_type_answer_normalizes_whitespace_and_punctuation() -> None:
    """Typed answers ignore trailing punctuation, extra spaces, and case."""
    exercise = _exercise(
        "type_answer",
        {"accepted_answers": ["gracias", "muchas gracias"]},
        None,
        {"source_sentence": "Thank you", "placeholder": "Type in Spanish"},
    )
    assert evaluate_submitted_answer(exercise, {"text": "  Gracias!  "}) is True
    assert evaluate_submitted_answer(exercise, {"text": "muchas   gracias."}) is True
    assert evaluate_submitted_answer(exercise, {"text": "hola"}) is False
    assert normalize_type_answer(" Gracias! ") == "gracias"
