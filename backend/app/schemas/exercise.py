"""Pydantic v2 schemas for the five canonical exercise JSON contracts (§7)."""

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator

MIN_MULTIPLE_CHOICE_OPTIONS = 3
MAX_MULTIPLE_CHOICE_OPTIONS = 4
MIN_MATCH_PAIRS = 4
MAX_MATCH_PAIRS = 5
MIN_WORD_BANK_TOKENS = 2
MIN_FILL_BLANK_CHOICES = 2
MIN_ACCEPTED_ANSWERS = 1


class StrictSchema(BaseModel):
    """Reject unknown keys so seeded and submitted payloads stay contract-shaped."""

    model_config = ConfigDict(extra="forbid")


class MultipleChoiceChoice(StrictSchema):
    """One selectable option for a multiple-choice exercise."""

    id: str = Field(min_length=1)
    text: str = Field(min_length=1)


class MultipleChoiceContent(StrictSchema):
    """`content_json` for `multiple_choice`."""

    question_text: str = Field(min_length=1)


class MultipleChoiceOptions(StrictSchema):
    """`options_json` for `multiple_choice` (3–4 choices)."""

    choices: list[MultipleChoiceChoice]

    @field_validator("choices")
    @classmethod
    def validate_choice_count_and_ids(
        cls, choices: list[MultipleChoiceChoice]
    ) -> list[MultipleChoiceChoice]:
        """Require 3–4 uniquely identified choices."""
        if not MIN_MULTIPLE_CHOICE_OPTIONS <= len(choices) <= MAX_MULTIPLE_CHOICE_OPTIONS:
            raise ValueError("multiple_choice requires 3–4 choices.")
        choice_ids = [choice.id for choice in choices]
        if len(choice_ids) != len(set(choice_ids)):
            raise ValueError("multiple_choice choice ids must be unique.")
        return choices


class MultipleChoiceCorrectAnswer(StrictSchema):
    """`correct_answer_json` for `multiple_choice`."""

    choice_id: str = Field(min_length=1)


class MultipleChoiceSubmittedAnswer(StrictSchema):
    """`submitted_answer_json` for `multiple_choice`."""

    choice_id: str = Field(min_length=1)


class TranslateContent(StrictSchema):
    """`content_json` for `translate`."""

    source_sentence: str = Field(min_length=1)
    source_language: str = Field(min_length=1)
    target_language: str = Field(min_length=1)


class TranslateOptions(StrictSchema):
    """`options_json` for `translate` word-bank chips, including distractors."""

    word_bank: list[str]

    @field_validator("word_bank")
    @classmethod
    def validate_word_bank(cls, word_bank: list[str]) -> list[str]:
        """Require a non-empty bank of non-blank tokens."""
        if len(word_bank) < MIN_WORD_BANK_TOKENS:
            raise ValueError("translate word_bank must include at least two tokens.")
        if any(not token.strip() for token in word_bank):
            raise ValueError("translate word_bank tokens must be non-empty.")
        return word_bank


class TranslateCorrectAnswer(StrictSchema):
    """`correct_answer_json` for `translate`."""

    accepted_tokens: list[list[str]]

    @field_validator("accepted_tokens")
    @classmethod
    def validate_accepted_tokens(cls, accepted_tokens: list[list[str]]) -> list[list[str]]:
        """Require at least one non-empty accepted token sequence."""
        if not accepted_tokens:
            raise ValueError("translate accepted_tokens must contain at least one sequence.")
        for sequence in accepted_tokens:
            if not sequence or any(not token.strip() for token in sequence):
                raise ValueError("translate accepted token sequences must be non-empty.")
        return accepted_tokens


class TranslateSubmittedAnswer(StrictSchema):
    """`submitted_answer_json` for `translate`."""

    tokens: list[str]


class MatchPairItem(StrictSchema):
    """One tappable item on either side of a match-pairs board."""

    id: str = Field(min_length=1)
    text: str = Field(min_length=1)


class MatchPairsContent(StrictSchema):
    """`content_json` for `match_pairs`."""

    instruction_hint: str = Field(min_length=1)


class MatchPairsOptions(StrictSchema):
    """`options_json` for `match_pairs` (4–5 pre-shuffled pairs)."""

    left_items: list[MatchPairItem]
    right_items: list[MatchPairItem]

    @model_validator(mode="after")
    def validate_pair_counts(self) -> "MatchPairsOptions":
        """Require 4–5 items on each side with unique ids."""
        if not MIN_MATCH_PAIRS <= len(self.left_items) <= MAX_MATCH_PAIRS:
            raise ValueError("match_pairs requires 4–5 left items.")
        if len(self.left_items) != len(self.right_items):
            raise ValueError("match_pairs left_items and right_items must have the same length.")
        left_ids = [item.id for item in self.left_items]
        right_ids = [item.id for item in self.right_items]
        if len(left_ids) != len(set(left_ids)) or len(right_ids) != len(set(right_ids)):
            raise ValueError("match_pairs item ids must be unique on each side.")
        return self


class MatchPairsCorrectAnswer(StrictSchema):
    """`correct_answer_json` for `match_pairs` mapping left_id -> right_id."""

    pairs: dict[str, str]


class MatchPairsSubmittedAnswer(StrictSchema):
    """`submitted_answer_json` for `match_pairs`."""

    pairs: dict[str, str]


class FillBlankContent(StrictSchema):
    """`content_json` for `fill_blank`."""

    sentence_before: str
    sentence_after: str
    translation_hint: str = Field(min_length=1)


class FillBlankOptions(StrictSchema):
    """`options_json` for `fill_blank` word chips."""

    choices: list[str]

    @field_validator("choices")
    @classmethod
    def validate_choices(cls, choices: list[str]) -> list[str]:
        """Require at least two non-empty chips."""
        if len(choices) < MIN_FILL_BLANK_CHOICES:
            raise ValueError("fill_blank requires at least two choices.")
        if any(not choice.strip() for choice in choices):
            raise ValueError("fill_blank choices must be non-empty.")
        return choices


class FillBlankCorrectAnswer(StrictSchema):
    """`correct_answer_json` for `fill_blank`."""

    answer: str = Field(min_length=1)


class FillBlankSubmittedAnswer(StrictSchema):
    """`submitted_answer_json` for `fill_blank`."""

    answer: str


class TypeAnswerContent(StrictSchema):
    """`content_json` for `type_answer`."""

    source_sentence: str = Field(min_length=1)
    placeholder: str = Field(min_length=1)


class TypeAnswerCorrectAnswer(StrictSchema):
    """`correct_answer_json` for `type_answer`."""

    accepted_answers: list[str]

    @field_validator("accepted_answers")
    @classmethod
    def validate_accepted_answers(cls, accepted_answers: list[str]) -> list[str]:
        """Require at least one non-empty accepted string."""
        if len(accepted_answers) < MIN_ACCEPTED_ANSWERS:
            raise ValueError("type_answer requires at least one accepted answer.")
        if any(not answer.strip() for answer in accepted_answers):
            raise ValueError("type_answer accepted answers must be non-empty.")
        return accepted_answers


class TypeAnswerSubmittedAnswer(StrictSchema):
    """`submitted_answer_json` for `type_answer`."""

    text: str


class ExercisePayload(StrictSchema):
    """Full seeded exercise document validated before persistence."""

    exercise_type: Literal[
        "multiple_choice",
        "translate",
        "match_pairs",
        "fill_blank",
        "type_answer",
    ]
    content_json: dict[str, Any]
    options_json: dict[str, Any] | None
    correct_answer_json: dict[str, Any]

    @model_validator(mode="after")
    def validate_type_specific_payload(self) -> "ExercisePayload":
        """Validate content/options/answers against the §7 contract for this type."""
        validate_exercise_json(
            self.exercise_type,
            self.content_json,
            self.options_json,
            self.correct_answer_json,
        )
        return self


def validate_exercise_json(
    exercise_type: str,
    content_json: dict[str, Any],
    options_json: dict[str, Any] | None,
    correct_answer_json: dict[str, Any],
) -> None:
    """Validate one exercise's JSON blobs against the canonical §7 schemas.

    Args:
        exercise_type: One of the five supported exercise type strings.
        content_json: Type-specific prompt content.
        options_json: Type-specific choices, or `None` for `type_answer`.
        correct_answer_json: Server-only answer key.

    Raises:
        ValueError: If the type is unknown or any blob fails schema/integrity checks.
    """
    if exercise_type == "multiple_choice":
        content = MultipleChoiceContent.model_validate(content_json)
        options = MultipleChoiceOptions.model_validate(options_json)
        correct = MultipleChoiceCorrectAnswer.model_validate(correct_answer_json)
        choice_ids = {choice.id for choice in options.choices}
        if correct.choice_id not in choice_ids:
            raise ValueError("multiple_choice correct choice_id must exist in choices.")
        _ = content
        return

    if exercise_type == "translate":
        TranslateContent.model_validate(content_json)
        options = TranslateOptions.model_validate(options_json)
        correct = TranslateCorrectAnswer.model_validate(correct_answer_json)
        bank_normalized = {token.strip().casefold() for token in options.word_bank}
        for sequence in correct.accepted_tokens:
            missing = [
                token for token in sequence if token.strip().casefold() not in bank_normalized
            ]
            if missing:
                raise ValueError("translate accepted tokens must appear in word_bank.")
        return

    if exercise_type == "match_pairs":
        MatchPairsContent.model_validate(content_json)
        options = MatchPairsOptions.model_validate(options_json)
        correct = MatchPairsCorrectAnswer.model_validate(correct_answer_json)
        left_ids = {item.id for item in options.left_items}
        right_ids = {item.id for item in options.right_items}
        if set(correct.pairs) != left_ids:
            raise ValueError("match_pairs correct pairs must map every left id.")
        if set(correct.pairs.values()) != right_ids:
            raise ValueError("match_pairs correct pairs must use every right id exactly once.")
        return

    if exercise_type == "fill_blank":
        FillBlankContent.model_validate(content_json)
        options = FillBlankOptions.model_validate(options_json)
        correct = FillBlankCorrectAnswer.model_validate(correct_answer_json)
        normalized_choices = {choice.strip().casefold() for choice in options.choices}
        if correct.answer.strip().casefold() not in normalized_choices:
            raise ValueError("fill_blank answer must appear in choices.")
        return

    if exercise_type == "type_answer":
        TypeAnswerContent.model_validate(content_json)
        if options_json is not None:
            raise ValueError("type_answer options_json must be null.")
        TypeAnswerCorrectAnswer.model_validate(correct_answer_json)
        return

    raise ValueError(f"Unsupported exercise_type: {exercise_type}")
