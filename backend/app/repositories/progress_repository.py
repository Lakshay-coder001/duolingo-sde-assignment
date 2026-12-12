"""Queries for lesson completions, skill progress, and daily XP."""

from datetime import date

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import DailyActivity, UserLessonCompletion, UserSkillProgress


def list_completed_lesson_ids(session: Session, user_id: int) -> set[int]:
    """Return lesson ids the learner has completed at least once.

    Args:
        session: Open SQLAlchemy session.
        user_id: Learner primary key.

    Returns:
        A set of completed lesson ids.
    """
    statement = select(UserLessonCompletion.lesson_id).where(
        UserLessonCompletion.user_id == user_id
    )
    return set(session.scalars(statement).all())


def list_skill_progress_rows(session: Session, user_id: int) -> list[UserSkillProgress]:
    """Return persisted skill-progress rows for one learner.

    Args:
        session: Open SQLAlchemy session.
        user_id: Learner primary key.

    Returns:
        Skill progress rows, possibly empty before seeding or first play.
    """
    statement = select(UserSkillProgress).where(UserSkillProgress.user_id == user_id)
    return list(session.scalars(statement).all())


def get_daily_activity(session: Session, user_id: int, activity_date: date) -> DailyActivity | None:
    """Return the learner's UTC-day activity row when it exists.

    Args:
        session: Open SQLAlchemy session.
        user_id: Learner primary key.
        activity_date: UTC calendar date.

    Returns:
        The matching `DailyActivity`, or `None`.
    """
    statement = select(DailyActivity).where(
        DailyActivity.user_id == user_id,
        DailyActivity.activity_date == activity_date,
    )
    return session.scalars(statement).first()
