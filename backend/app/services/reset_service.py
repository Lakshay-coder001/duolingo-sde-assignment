"""Restore the default demo learner to the seeded Stage 3 progress state."""

from datetime import datetime

from seed.seed_data import _ensure_default_progress
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from app.core.constants import (
    DEFAULT_DAILY_XP_GOAL,
    DEFAULT_GEMS,
    MAX_HEARTS,
    SEEDED_DEFAULT_STREAK,
    SEEDED_DEFAULT_TODAY_XP,
    SEEDED_DEFAULT_TOTAL_XP,
)
from app.models import (
    DailyActivity,
    ExerciseAttempt,
    Lesson,
    LessonSession,
    Skill,
    User,
    UserLessonCompletion,
    UserSkillProgress,
    UserStats,
)
from app.schemas.stats import LearnerStats
from app.services.stats_service import build_learner_stats


def reset_demo_progress(session: Session, user: User, now_utc: datetime) -> LearnerStats:
    """Clear demo progress and restore the seeded Skill 1 starting state.

    Args:
        session: Open SQLAlchemy session.
        user: Current default learner.
        now_utc: Injectable UTC clock value.

    Returns:
        Fresh learner stats after the reset transaction commits.
    """
    session.execute(
        delete(ExerciseAttempt).where(
            ExerciseAttempt.session_id.in_(
                select(LessonSession.id).where(LessonSession.user_id == user.id)
            )
        )
    )
    session.execute(delete(LessonSession).where(LessonSession.user_id == user.id))
    session.execute(delete(UserLessonCompletion).where(UserLessonCompletion.user_id == user.id))
    session.execute(delete(UserSkillProgress).where(UserSkillProgress.user_id == user.id))
    session.execute(delete(DailyActivity).where(DailyActivity.user_id == user.id))

    stats = user.stats
    if stats is None:
        stats = UserStats(user_id=user.id)
        session.add(stats)
        user.stats = stats

    stats.total_xp = SEEDED_DEFAULT_TOTAL_XP
    stats.current_streak = SEEDED_DEFAULT_STREAK
    stats.longest_streak = SEEDED_DEFAULT_STREAK
    stats.hearts = MAX_HEARTS
    stats.max_hearts = MAX_HEARTS
    stats.gems = DEFAULT_GEMS
    stats.daily_xp_goal = DEFAULT_DAILY_XP_GOAL
    stats.last_heart_regeneration_at = None
    stats.last_activity_date = now_utc.date()
    session.flush()

    skills = list(session.scalars(select(Skill)).all())
    lessons = list(session.scalars(select(Lesson)).all())
    _ensure_default_progress(
        session,
        user,
        {skill.code: skill for skill in skills},
        {lesson.code: lesson for lesson in lessons},
        now_utc,
    )

    activity = session.scalars(
        select(DailyActivity).where(
            DailyActivity.user_id == user.id,
            DailyActivity.activity_date == now_utc.date(),
        )
    ).first()
    if activity is not None:
        activity.xp_earned = SEEDED_DEFAULT_TODAY_XP

    session.commit()
    session.refresh(user)
    if user.stats is not None:
        session.refresh(user.stats)
    return build_learner_stats(session, user, now_utc)
