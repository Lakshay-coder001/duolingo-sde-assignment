"""Sanitized lesson-fetch schemas. Answer keys are never included."""

from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class SanitizedExercise(BaseModel):
    """Exercise payload safe to send to the lesson player."""

    model_config = ConfigDict(extra="forbid")

    id: int
    code: str
    exercise_type: str
    prompt: str
    instruction: str
    explanation: str | None
    options_json: dict[str, Any] | None
    content_json: dict[str, Any]
    order_index: int


class LessonDetailResponse(BaseModel):
    """`GET /api/v1/lessons/{lesson_id}` body without `correct_answer_json`."""

    model_config = ConfigDict(extra="forbid")

    id: int
    code: str
    title: str
    order_index: int
    xp_reward: int
    skill_id: int
    skill_title: str
    exercises: list[SanitizedExercise] = Field(default_factory=list)
