"""Lesson session lifecycle and per-exercise attempt records."""

from datetime import datetime
from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

if TYPE_CHECKING:
    from app.models.course import Exercise, Lesson
    from app.models.user import User

LESSON_SESSION_STATUSES = ("in_progress", "completed", "failed", "abandoned")


class LessonSession(Base):
    """One learner attempt at a lesson, including resume and completion state."""

    __tablename__ = "lesson_sessions"
    __table_args__ = (
        CheckConstraint(
            "status IN ('in_progress', 'completed', 'failed', 'abandoned')",
            name="ck_lesson_sessions_status",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", name="fk_lesson_sessions_user_id_users", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    lesson_id: Mapped[int] = mapped_column(
        ForeignKey("lessons.id", name="fk_lesson_sessions_lesson_id_lessons", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="in_progress")
    current_exercise_index: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    correct_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    mistakes_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    xp_awarded: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    started_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    completed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)

    user: Mapped["User"] = relationship(back_populates="lesson_sessions")
    lesson: Mapped["Lesson"] = relationship(back_populates="sessions")
    attempts: Mapped[list["ExerciseAttempt"]] = relationship(
        back_populates="session",
        cascade="all, delete-orphan",
    )


class ExerciseAttempt(Base):
    """A single submitted answer. Unique guards enforce idempotency and one try per exercise."""

    __tablename__ = "exercise_attempts"
    __table_args__ = (
        UniqueConstraint(
            "session_id",
            "request_id",
            name="uq_exercise_attempts_session_id_request_id",
        ),
        UniqueConstraint(
            "session_id",
            "exercise_id",
            name="uq_exercise_attempts_session_id_exercise_id",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    session_id: Mapped[int] = mapped_column(
        ForeignKey(
            "lesson_sessions.id",
            name="fk_exercise_attempts_session_id_lesson_sessions",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )
    exercise_id: Mapped[int] = mapped_column(
        ForeignKey(
            "exercises.id",
            name="fk_exercise_attempts_exercise_id_exercises",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )
    request_id: Mapped[str] = mapped_column(String(64), nullable=False)
    submitted_answer_json: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    is_correct: Mapped[bool] = mapped_column(Boolean, nullable=False)
    answered_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    session: Mapped[LessonSession] = relationship(back_populates="attempts")
    exercise: Mapped["Exercise"] = relationship(back_populates="attempts")
