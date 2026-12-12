"""Pydantic validation for the five canonical exercise contracts."""

import pytest
from app.schemas.exercise import ExercisePayload, validate_exercise_json
from pydantic import ValidationError
from seed.catalog import SKILLS, lesson_exercises


def _catalog_lessons() -> list[tuple[str, str]]:
    """Return `(lesson_code, skill_title)` pairs from the seeded skill graph."""
    pairs: list[tuple[str, str]] = []
    for skill in SKILLS:
        for lesson in skill["lessons"]:
            pairs.append((lesson["code"], skill["title"]))
    return pairs


def test_catalog_exercises_match_all_five_contracts() -> None:
    """Every generated catalog exercise must validate against the §7 schemas."""
    for lesson_code, skill_title in _catalog_lessons():
        exercises = lesson_exercises(lesson_code, skill_title)
        types = {exercise["exercise_type"] for exercise in exercises}
        assert types == {
            "multiple_choice",
            "translate",
            "match_pairs",
            "fill_blank",
            "type_answer",
        }
        assert len(exercises) == 5
        for exercise in exercises:
            ExercisePayload.model_validate(
                {
                    "exercise_type": exercise["exercise_type"],
                    "content_json": exercise["content_json"],
                    "options_json": exercise["options_json"],
                    "correct_answer_json": exercise["correct_answer_json"],
                }
            )


def test_catalog_skills_serve_distinct_questions() -> None:
    """Different skills must not share the same first-exercise prompt set."""
    prompts_by_skill: dict[str, tuple[str, ...]] = {}
    for skill in SKILLS:
        first_lesson = skill["lessons"][0]["code"]
        exercises = lesson_exercises(first_lesson, skill["title"])
        prompts_by_skill[skill["code"]] = tuple(exercise["prompt"] for exercise in exercises)

    unique_prompt_sets = set(prompts_by_skill.values())
    assert len(unique_prompt_sets) == len(prompts_by_skill)

    greetings = lesson_exercises("greetings-1", "Greetings")
    food = lesson_exercises("food-1", "Food")
    assert greetings[0]["content_json"]["question_text"] == "Hello"
    assert food[0]["content_json"]["question_text"] == "Coffee"
    assert (
        greetings[1]["content_json"]["source_sentence"]
        != food[1]["content_json"]["source_sentence"]
    )


def test_multiple_choice_rejects_unknown_choice_id() -> None:
    """The correct choice_id must exist in the options list."""
    with pytest.raises(ValueError, match="choice_id"):
        validate_exercise_json(
            "multiple_choice",
            {"question_text": "Hello"},
            {
                "choices": [
                    {"id": "a", "text": "Hola"},
                    {"id": "b", "text": "Adiós"},
                    {"id": "c", "text": "Sí"},
                ]
            },
            {"choice_id": "z"},
        )


def test_type_answer_requires_null_options() -> None:
    """`type_answer` must not ship a word bank or choice list."""
    with pytest.raises(ValueError, match="null"):
        validate_exercise_json(
            "type_answer",
            {"source_sentence": "Thank you", "placeholder": "Spanish"},
            {"choices": ["gracias"]},
            {"accepted_answers": ["gracias"]},
        )


def test_exercise_payload_forbids_extra_keys() -> None:
    """Unknown JSON keys must fail validation during seeding."""
    with pytest.raises(ValidationError):
        ExercisePayload.model_validate(
            {
                "exercise_type": "fill_blank",
                "content_json": {
                    "sentence_before": "Buenos ",
                    "sentence_after": ".",
                    "translation_hint": "Good morning.",
                    "extra": "nope",
                },
                "options_json": {"choices": ["días", "noches"]},
                "correct_answer_json": {"answer": "días"},
            }
        )
