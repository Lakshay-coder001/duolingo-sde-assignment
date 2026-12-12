"""Persisted lesson completions, skill progress, and daily XP activity."""

from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

if TYPE_CHECKING:
    from app.models.course import Lesson, Skill
    from app.models.user import User


class UserLessonCompletion(Base):
    """First-completion marker used to distinguish first-clear XP from replay XP."""

    __tablename__ = "user_lesson_completions"
    __table_args__ = (
        UniqueConstraint(
            "user_id", "lesson_id", name="uq_user_lesson_completions_user_id_lesson_id"
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", name="fk_user_lesson_completions_user_id_users", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    lesson_id: Mapped[int] = mapped_column(
        ForeignKey(
            "lessons.id",
            name="fk_user_lesson_completions_lesson_id_lessons",
            ondelete="CASCADE",
        ),
        nullable=False,
        index=True,
    )
    first_completed_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    completions_count: Mapped[int] = mapped_column(Integer, nullable=False, default=1)

    user: Mapped["User"] = relationship(back_populates="lesson_completions")
    lesson: Mapped["Lesson"] = relationship(back_populates="completions")


class UserSkillProgress(Base):
    """Per-learner skill completion counts, crowns, and unlock progress."""

    __tablename__ = "user_skill_progress"
    __table_args__ = (
        UniqueConstraint("user_id", "skill_id", name="uq_user_skill_progress_user_id_skill_id"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", name="fk_user_skill_progress_user_id_users", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    skill_id: Mapped[int] = mapped_column(
        ForeignKey("skills.id", name="fk_user_skill_progress_skill_id_skills", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    completed_lessons: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    total_lessons: Mapped[int] = mapped_column(Integer, nullable=False)
    crowns: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    is_completed: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)

    user: Mapped["User"] = relationship(back_populates="skill_progress_rows")
    skill: Mapped["Skill"] = relationship(back_populates="progress_rows")


class DailyActivity(Base):
    """UTC calendar-day XP earned by one learner."""

    __tablename__ = "daily_activities"
    __table_args__ = (
        UniqueConstraint(
            "user_id", "activity_date", name="uq_daily_activities_user_id_activity_date"
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", name="fk_daily_activities_user_id_users", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    activity_date: Mapped[date] = mapped_column(Date, nullable=False)
    xp_earned: Mapped[int] = mapped_column(Integer, nullable=False, default=0)

    user: Mapped["User"] = relationship(back_populates="daily_activities")
