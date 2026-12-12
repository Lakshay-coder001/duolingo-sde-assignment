"""Current-learner stats, progress, and profile routes."""

from datetime import datetime
from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.errors import raise_api_error
from app.db.session import get_db
from app.dependencies import get_current_user, get_request_utc_now
from app.models import User
from app.repositories.course_repository import get_course_path_graph, list_courses
from app.schemas.stats import (
    DailyGoalUpdateRequest,
    LearnerStats,
    ProfileResponse,
    ProgressResponse,
)
from app.services.profile_service import get_profile
from app.services.progress_service import build_progress_summary
from app.services.reset_service import reset_demo_progress
from app.services.stats_service import build_learner_stats, practice_hearts, update_daily_xp_goal

router = APIRouter(prefix="/api/v1", tags=["me"])


@router.get("/me/stats", response_model=LearnerStats)
def read_my_stats(
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    now_utc: Annotated[datetime, Depends(get_request_utc_now)],
) -> LearnerStats:
    """Return current learner stats after lazy heart regeneration.

    Args:
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.
        now_utc: Injectable UTC clock.

    Returns:
        XP, streak, hearts, gems, and today's XP.
    """
    return build_learner_stats(session, current_user, now_utc)


@router.get("/me/progress", response_model=ProgressResponse)
def read_my_progress(
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> ProgressResponse:
    """Return skill progress and completed lesson ids.

    Args:
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.

    Returns:
        Progress summary for the seeded course.
    """
    courses = list_courses(session)
    if not courses:
        raise_api_error(status.HTTP_404_NOT_FOUND, "Course not found.", "COURSE_NOT_FOUND")
    course = get_course_path_graph(session, courses[0].id)
    if course is None:
        raise_api_error(status.HTTP_404_NOT_FOUND, "Course not found.", "COURSE_NOT_FOUND")
    return build_progress_summary(session, course, current_user.id)


@router.get("/profile", response_model=ProfileResponse)
def read_profile(
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    now_utc: Annotated[datetime, Depends(get_request_utc_now)],
) -> ProfileResponse:
    """Return profile identity, stats, and derived milestone cards.

    Args:
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.
        now_utc: Injectable UTC clock.

    Returns:
        Profile summary used by the later Profile screen.
    """
    return get_profile(session, current_user, now_utc)


@router.patch("/me/goal", response_model=LearnerStats)
def update_my_goal(
    payload: DailyGoalUpdateRequest,
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    now_utc: Annotated[datetime, Depends(get_request_utc_now)],
) -> LearnerStats:
    """Persist a daily XP goal in `10..100` and return refreshed stats.

    Args:
        payload: Requested `daily_xp_goal`.
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.
        now_utc: Injectable UTC clock.

    Returns:
        Updated learner stats.
    """
    return update_daily_xp_goal(session, current_user, payload.daily_xp_goal, now_utc)


@router.post("/me/reset", response_model=LearnerStats)
def reset_my_progress(
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    now_utc: Annotated[datetime, Depends(get_request_utc_now)],
) -> LearnerStats:
    """Restore the default demo learner to the seeded Skill 1 starting state.

    Args:
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.
        now_utc: Injectable UTC clock.

    Returns:
        Learner stats after progress, sessions, and the daily goal are reset.
    """
    return reset_demo_progress(session, current_user, now_utc)


@router.post("/hearts/practice", response_model=LearnerStats)
def practice_restore_heart(
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
    now_utc: Annotated[datetime, Depends(get_request_utc_now)],
) -> LearnerStats:
    """Apply lazy regen, then restore one heart unless hearts are already full.

    Args:
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.
        now_utc: Injectable UTC clock.

    Returns:
        Updated learner stats after the mocked practice refill.
    """
    return practice_hearts(session, current_user, now_utc)
