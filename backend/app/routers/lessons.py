"""Lesson content routes."""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas.lesson import LessonDetailResponse
from app.services.lesson_service import get_sanitized_lesson

router = APIRouter(prefix="/api/v1", tags=["lessons"])


@router.get("/lessons/{lesson_id}", response_model=LessonDetailResponse)
def read_lesson(
    lesson_id: int,
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> LessonDetailResponse:
    """Return sanitized lesson exercises after the skill-unlock check.

    Args:
        lesson_id: Lesson primary key.
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.

    Returns:
        Lesson detail without `correct_answer_json`.
    """
    return get_sanitized_lesson(session, lesson_id, current_user)
