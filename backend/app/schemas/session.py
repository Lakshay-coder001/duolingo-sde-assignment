"""Session create/resume, answer, and completion API contracts."""

from typing import Any, Literal

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.lesson import SanitizedExercise
from app.schemas.stats import LearnerStats, SkillProgressItem

SessionStatus = Literal["in_progress", "completed", "failed", "abandoned"]


class CreateSessionRequest(BaseModel):
    """`POST /api/v1/sessions` body."""

    model_config = ConfigDict(extra="forbid")

    lesson_id: int = Field(gt=0)


class SubmitAnswerRequest(BaseModel):
    """`POST /api/v1/sessions/{session_id}/answers` body."""

    model_config = ConfigDict(extra="forbid")

    exercise_id: int = Field(gt=0)
    request_id: str = Field(min_length=1, max_length=64)
    answer: dict[str, Any]


class SessionState(BaseModel):
    """Public lesson-session state. Never includes answer keys."""

    model_config = ConfigDict(extra="forbid")

    id: int
    lesson_id: int
    status: SessionStatus
    current_exercise_index: int
    correct_count: int
    mistakes_count: int
    xp_awarded: int
    hearts: int
    max_hearts: int


class SessionAttempt(BaseModel):
    """A recorded attempt without the correctness-revealing answer key."""

    model_config = ConfigDict(extra="forbid")

    exercise_id: int
    request_id: str
    submitted_answer_json: dict[str, Any]
    is_correct: bool


class SessionResponse(BaseModel):
    """`POST /sessions` and `GET /sessions/{id}` payload."""

    model_config = ConfigDict(extra="forbid")

    session: SessionState
    lesson_title: str
    skill_title: str
    exercises: list[SanitizedExercise]
    attempts: list[SessionAttempt]


class AnswerResponse(BaseModel):
    """Result of one evaluated (or idempotently replayed) answer."""

    model_config = ConfigDict(extra="forbid")

    is_correct: bool
    correct_answer_display: str
    explanation: str | None
    hearts_remaining: int
    max_hearts: int
    session_status: SessionStatus
    current_exercise_index: int
    correct_count: int
    mistakes_count: int


class CompleteSessionResponse(BaseModel):
    """`POST /sessions/{id}/complete` summary used by the Lesson Complete modal."""

    model_config = ConfigDict(extra="forbid")

    session_status: SessionStatus
    xp_awarded: int
    is_replay: bool
    accuracy_percent: int
    stats: LearnerStats
    skill_progress: SkillProgressItem


class AbandonSessionResponse(BaseModel):
    """`POST /sessions/{id}/abandon` acknowledgement."""

    model_config = ConfigDict(extra="forbid")

    session_id: int
    session_status: SessionStatus
