"""Answer normalization, evaluation, and feedback display for the five exercise types."""

from typing import Any

from pydantic import ValidationError

from app.models import Exercise
from app.schemas.exercise import (
    FillBlankCorrectAnswer,
    FillBlankSubmittedAnswer,
    MatchPairsCorrectAnswer,
    MatchPairsOptions,
    MatchPairsSubmittedAnswer,
    MultipleChoiceCorrectAnswer,
    MultipleChoiceOptions,
    MultipleChoiceSubmittedAnswer,
    TranslateCorrectAnswer,
    TranslateSubmittedAnswer,
    TypeAnswerCorrectAnswer,
    TypeAnswerSubmittedAnswer,
)

TRAILING_PUNCTUATION = ".!?"


class InvalidSubmittedAnswer(ValueError):
    """Raised when a submitted answer does not match the §7 payload contract."""


def normalize_translate_token(token: str) -> str:
    """Trim and case-fold one word-bank token.

    Args:
        token: Raw token from the learner or answer key.

    Returns:
        The normalized token used for sequence comparison.
    """
    return token.strip().casefold()


def normalize_fill_blank_answer(answer: str) -> str:
    """Trim and case-fold a fill-in-the-blank chip.

    Args:
        answer: Submitted or correct blank text.

    Returns:
        The normalized answer string.
    """
    return answer.strip().casefold()


def normalize_type_answer(text: str) -> str:
    """Normalize typed answers: trim, collapse spaces, strip trailing punctuation, case-fold.

    Args:
        text: Raw typed response or accepted answer.

    Returns:
        The normalized comparison string.
    """
    collapsed = " ".join(text.strip().split())
    stripped = collapsed.rstrip(TRAILING_PUNCTUATION)
    return stripped.casefold()


def _validate_submitted(model_cls: type[Any], answer: dict[str, Any]) -> Any:
    """Validate a submitted answer dict against the type-specific schema.

    Args:
        model_cls: Pydantic model for the submitted payload.
        answer: Raw `answer` object from the client.

    Returns:
        The validated model instance.

    Raises:
        InvalidSubmittedAnswer: If the payload fails schema validation.
    """
    try:
        return model_cls.model_validate(answer)
    except ValidationError as exc:
        raise InvalidSubmittedAnswer(
            "Submitted answer does not match the exercise contract."
        ) from exc


def evaluate_submitted_answer(exercise: Exercise, answer: dict[str, Any]) -> bool:
    """Return whether a submitted answer is correct for the exercise type.

    Args:
        exercise: Persisted exercise including the server-only answer key.
        answer: Client-submitted answer payload.

    Returns:
        `True` when the normalized submission matches the answer key.

    Raises:
        InvalidSubmittedAnswer: If the submitted payload is malformed.
    """
    if exercise.exercise_type == "multiple_choice":
        submitted = _validate_submitted(MultipleChoiceSubmittedAnswer, answer)
        correct = MultipleChoiceCorrectAnswer.model_validate(exercise.correct_answer_json)
        return submitted.choice_id == correct.choice_id

    if exercise.exercise_type == "translate":
        submitted = _validate_submitted(TranslateSubmittedAnswer, answer)
        correct = TranslateCorrectAnswer.model_validate(exercise.correct_answer_json)
        submitted_tokens = [normalize_translate_token(token) for token in submitted.tokens]
        accepted = [
            [normalize_translate_token(token) for token in sequence]
            for sequence in correct.accepted_tokens
        ]
        return submitted_tokens in accepted

    if exercise.exercise_type == "match_pairs":
        submitted = _validate_submitted(MatchPairsSubmittedAnswer, answer)
        correct = MatchPairsCorrectAnswer.model_validate(exercise.correct_answer_json)
        return submitted.pairs == correct.pairs

    if exercise.exercise_type == "fill_blank":
        submitted = _validate_submitted(FillBlankSubmittedAnswer, answer)
        correct = FillBlankCorrectAnswer.model_validate(exercise.correct_answer_json)
        return normalize_fill_blank_answer(submitted.answer) == normalize_fill_blank_answer(
            correct.answer
        )

    if exercise.exercise_type == "type_answer":
        submitted = _validate_submitted(TypeAnswerSubmittedAnswer, answer)
        correct = TypeAnswerCorrectAnswer.model_validate(exercise.correct_answer_json)
        normalized_submitted = normalize_type_answer(submitted.text)
        accepted = {normalize_type_answer(item) for item in correct.accepted_answers}
        return normalized_submitted in accepted

    raise InvalidSubmittedAnswer(f"Unsupported exercise_type: {exercise.exercise_type}")


def correct_answer_display(exercise: Exercise) -> str:
    """Build the human-readable correct solution shown after a wrong answer.

    Args:
        exercise: Persisted exercise including options and the answer key.

    Returns:
        A display string for the bottom feedback bar.
    """
    if exercise.exercise_type == "multiple_choice":
        correct = MultipleChoiceCorrectAnswer.model_validate(exercise.correct_answer_json)
        options = MultipleChoiceOptions.model_validate(exercise.options_json)
        for choice in options.choices:
            if choice.id == correct.choice_id:
                return choice.text
        return correct.choice_id

    if exercise.exercise_type == "translate":
        correct = TranslateCorrectAnswer.model_validate(exercise.correct_answer_json)
        return " ".join(correct.accepted_tokens[0])

    if exercise.exercise_type == "match_pairs":
        correct = MatchPairsCorrectAnswer.model_validate(exercise.correct_answer_json)
        options = MatchPairsOptions.model_validate(exercise.options_json)
        left_text = {item.id: item.text for item in options.left_items}
        right_text = {item.id: item.text for item in options.right_items}
        pairs = [
            f"{left_text.get(left_id, left_id)} = {right_text.get(right_id, right_id)}"
            for left_id, right_id in correct.pairs.items()
        ]
        return "; ".join(pairs)

    if exercise.exercise_type == "fill_blank":
        correct = FillBlankCorrectAnswer.model_validate(exercise.correct_answer_json)
        return correct.answer

    if exercise.exercise_type == "type_answer":
        correct = TypeAnswerCorrectAnswer.model_validate(exercise.correct_answer_json)
        return correct.accepted_answers[0]

    return ""
