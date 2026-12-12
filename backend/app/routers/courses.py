"""Course listing and learning-path routes."""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas.course import CourseListResponse, CoursePathResponse
from app.services.course_service import get_course_list, get_course_path

router = APIRouter(prefix="/api/v1", tags=["courses"])


@router.get("/courses", response_model=CourseListResponse)
def read_courses(session: Annotated[Session, Depends(get_db)]) -> CourseListResponse:
    """List seeded courses.

    Args:
        session: Request-scoped SQLAlchemy session.

    Returns:
        Active and inactive seeded courses.
    """
    return get_course_list(session)


@router.get("/courses/{course_id}/path", response_model=CoursePathResponse)
def read_course_path(
    course_id: int,
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> CoursePathResponse:
    """Return units, skills, and lessons with completed/available/locked states.

    Args:
        course_id: Course primary key.
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.

    Returns:
        The learning-path payload for Stage 4 UI consumption.
    """
    return get_course_path(session, course_id, current_user)
