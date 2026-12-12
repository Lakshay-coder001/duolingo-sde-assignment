"""Course listing and path reads."""

from fastapi import status
from sqlalchemy.orm import Session

from app.core.errors import raise_api_error
from app.models import User
from app.repositories.course_repository import get_course_path_graph, list_courses
from app.schemas.course import CourseListResponse, CoursePathResponse, CourseSummary
from app.services.progress_service import build_course_path


def get_course_list(session: Session) -> CourseListResponse:
    """Return seeded courses for `GET /api/v1/courses`.

    Args:
        session: Open SQLAlchemy session.

    Returns:
        Course summaries.
    """
    courses = [CourseSummary.model_validate(course) for course in list_courses(session)]
    return CourseListResponse(courses=courses)


def get_course_path(session: Session, course_id: int, user: User) -> CoursePathResponse:
    """Return the learning path with per-skill unlock state for the current learner.

    Args:
        session: Open SQLAlchemy session.
        course_id: Course primary key.
        user: Current learner.

    Returns:
        Path units, skills, and ordered lessons.

    Raises:
        HTTPException: 404 when the course does not exist.
    """
    course = get_course_path_graph(session, course_id)
    if course is None:
        raise_api_error(status.HTTP_404_NOT_FOUND, "Course not found.", "COURSE_NOT_FOUND")
    return build_course_path(session, course, user.id)
