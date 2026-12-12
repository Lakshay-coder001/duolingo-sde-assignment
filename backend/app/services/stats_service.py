"""Learner stats reads, including lazy heart regeneration and today's XP."""

from datetime import datetime

from fastapi import status
from sqlalchemy.orm import Session

from app.core.constants import MAX_DAILY_XP_GOAL, MIN_DAILY_XP_GOAL
from app.core.errors import raise_api_error
from app.models import User
from app.repositories.progress_repository import get_daily_activity
from app.schemas.stats import LearnerStats
from app.services.heart_service import (
    apply_lazy_heart_regeneration,
    next_heart_in_seconds,
    restore_practice_heart,
)


def build_learner_stats(session: Session, user: User, now_utc: datetime) -> LearnerStats:
    """Apply lazy heart regen, persist changes, and return the stats contract.

    Args:
        session: Open SQLAlchemy session.
        user: Current learner with stats loaded.
        now_utc: Injectable UTC clock value.

    Returns:
        Stats including `today_xp` and `next_heart_in_seconds`.

    Raises:
        RuntimeError: If the learner has no stats row.
    """
    if user.stats is None:
        raise RuntimeError("Current learner is missing a stats row.")

    if apply_lazy_heart_regeneration(user.stats, now_utc):
        session.add(user.stats)
        session.commit()
        session.refresh(user.stats)

    today_activity = get_daily_activity(session, user.id, now_utc.date())
    today_xp = today_activity.xp_earned if today_activity is not None else 0
    return LearnerStats(
        total_xp=user.stats.total_xp,
        current_streak=user.stats.current_streak,
        longest_streak=user.stats.longest_streak,
        hearts=user.stats.hearts,
        max_hearts=user.stats.max_hearts,
        next_heart_in_seconds=next_heart_in_seconds(user.stats, now_utc),
        gems=user.stats.gems,
        daily_xp_goal=user.stats.daily_xp_goal,
        today_xp=today_xp,
    )


def _persist_regen(session: Session, user: User, now_utc: datetime) -> None:
    """Apply lazy heart regeneration and persist stats when they changed.

    Args:
        session: Open SQLAlchemy session.
        user: Current learner with stats loaded.
        now_utc: Injectable UTC clock value.
    """
    if user.stats is None:
        raise RuntimeError("Current learner is missing a stats row.")
    if apply_lazy_heart_regeneration(user.stats, now_utc):
        session.add(user.stats)
        session.commit()
        session.refresh(user.stats)


def practice_hearts(session: Session, user: User, now_utc: datetime) -> LearnerStats:
    """Restore one heart via the mocked practice refill.

    Args:
        session: Open SQLAlchemy session.
        user: Current learner with stats loaded.
        now_utc: Injectable UTC clock value.

    Returns:
        Updated stats after the refill.

    Raises:
        RuntimeError: If the learner has no stats row.
        HTTPException: 409 when hearts are already full after lazy regen.
    """
    if user.stats is None:
        raise RuntimeError("Current learner is missing a stats row.")
    _persist_regen(session, user, now_utc)
    if user.stats.hearts >= user.stats.max_hearts:
        raise_api_error(
            status.HTTP_409_CONFLICT,
            "Hearts are already full.",
            "HEARTS_FULL",
        )
    restore_practice_heart(user.stats, now_utc)
    session.add(user.stats)
    session.commit()
    session.refresh(user.stats)
    return build_learner_stats(session, user, now_utc)


def update_daily_xp_goal(
    session: Session,
    user: User,
    daily_xp_goal: int,
    now_utc: datetime,
) -> LearnerStats:
    """Persist a validated daily XP goal and return refreshed stats.

    Args:
        session: Open SQLAlchemy session.
        user: Current learner with stats loaded.
        daily_xp_goal: Requested goal in `10..100`.
        now_utc: Injectable UTC clock value.

    Returns:
        Updated stats including today's XP.

    Raises:
        RuntimeError: If the learner has no stats row.
        HTTPException: 422 when the goal is outside `10..100`.
    """
    if user.stats is None:
        raise RuntimeError("Current learner is missing a stats row.")
    if daily_xp_goal < MIN_DAILY_XP_GOAL or daily_xp_goal > MAX_DAILY_XP_GOAL:
        raise_api_error(
            422,
            "Daily XP goal must be between 10 and 100.",
            "INVALID_DAILY_GOAL",
        )
    user.stats.daily_xp_goal = daily_xp_goal
    session.add(user.stats)
    session.commit()
    session.refresh(user.stats)
    return build_learner_stats(session, user, now_utc)
