"""Learner identity and persisted gamification stats."""

from datetime import date, datetime
from typing import TYPE_CHECKING

from sqlalchemy import Boolean, Date, DateTime, ForeignKey, Integer, String, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

if TYPE_CHECKING:
    from app.models.progress import DailyActivity, UserLessonCompletion, UserSkillProgress
    from app.models.session import LessonSession

DEFAULT_MAX_HEARTS = 5
DEFAULT_GEMS = 500
DEFAULT_DAILY_XP_GOAL = 20


class User(Base):
    """A learner account. The demo app resolves the default user via `is_default`."""

    __tablename__ = "users"
    __table_args__ = (UniqueConstraint("username", name="uq_users_username"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    username: Mapped[str] = mapped_column(String(64), nullable=False, index=True)
    display_name: Mapped[str] = mapped_column(String(128), nullable=False)
    avatar_color: Mapped[str] = mapped_column(String(16), nullable=False)
    is_default: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    stats: Mapped["UserStats"] = relationship(
        back_populates="user",
        uselist=False,
        cascade="all, delete-orphan",
    )
    lesson_sessions: Mapped[list["LessonSession"]] = relationship(back_populates="user")
    lesson_completions: Mapped[list["UserLessonCompletion"]] = relationship(back_populates="user")
    skill_progress_rows: Mapped[list["UserSkillProgress"]] = relationship(back_populates="user")
    daily_activities: Mapped[list["DailyActivity"]] = relationship(back_populates="user")


class UserStats(Base):
    """Authoritative XP, streak, hearts, gems, and daily-goal values for one learner."""

    __tablename__ = "user_stats"
    __table_args__ = (UniqueConstraint("user_id", name="uq_user_stats_user_id"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id", name="fk_user_stats_user_id_users", ondelete="CASCADE"),
        nullable=False,
    )
    total_xp: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    current_streak: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    longest_streak: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    hearts: Mapped[int] = mapped_column(Integer, nullable=False, default=DEFAULT_MAX_HEARTS)
    max_hearts: Mapped[int] = mapped_column(Integer, nullable=False, default=DEFAULT_MAX_HEARTS)
    gems: Mapped[int] = mapped_column(Integer, nullable=False, default=DEFAULT_GEMS)
    daily_xp_goal: Mapped[int] = mapped_column(
        Integer, nullable=False, default=DEFAULT_DAILY_XP_GOAL
    )
    last_heart_regeneration_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
    )
    last_activity_date: Mapped[date | None] = mapped_column(Date, nullable=True)

    user: Mapped[User] = relationship(back_populates="stats")
