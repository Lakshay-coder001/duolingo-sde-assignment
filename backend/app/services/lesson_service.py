"""Lesson fetch with skill-unlock enforcement and answer-key stripping."""

from fastapi import status
from sqlalchemy.orm import Session

from app.core.errors import raise_api_error
from app.models import Skill, User
from app.repositories.course_repository import get_course_path_graph, get_lesson_with_exercises
from app.repositories.progress_repository import list_completed_lesson_ids
from app.schemas.lesson import LessonDetailResponse, SanitizedExercise
from app.services.progress_service import SKILL_STATUS_LOCKED, skill_status_for_learner


def _skills_by_id_for_lesson_skill(session: Session, skill: Skill) -> dict[int, Skill]:
    """Load the parent course skill map so unlock checks can inspect predecessors.

    Args:
        session: Open SQLAlchemy session.
        skill: Skill that owns the requested lesson.

    Returns:
        Skills keyed by id for the parent course.
    """
    course = get_course_path_graph(session, skill.unit.course_id)
    if course is None:
        return {skill.id: skill}
    return {course_skill.id: course_skill for unit in course.units for course_skill in unit.skills}


def get_sanitized_lesson(session: Session, lesson_id: int, user: User) -> LessonDetailResponse:
    """Return lesson exercises without answer keys or pre-submit explanations.

    Args:
        session: Open SQLAlchemy session.
        lesson_id: Lesson primary key.
        user: Current learner.

    Returns:
        Sanitized lesson detail.

    Raises:
        HTTPException: 404 if missing/inactive, 403 if the parent skill is locked.
    """
    lesson = get_lesson_with_exercises(session, lesson_id)
    if lesson is None or not lesson.is_active:
        raise_api_error(status.HTTP_404_NOT_FOUND, "Lesson not found.", "LESSON_NOT_FOUND")

    completed_lesson_ids = list_completed_lesson_ids(session, user.id)
    skills_by_id = _skills_by_id_for_lesson_skill(session, lesson.skill)
    status_value = skill_status_for_learner(lesson.skill, completed_lesson_ids, skills_by_id)
    if status_value == SKILL_STATUS_LOCKED:
        raise_api_error(
            status.HTTP_403_FORBIDDEN,
            "Complete all lessons in the previous skill to unlock this lesson.",
            "SKILL_LOCKED",
        )

    exercises = [
        SanitizedExercise(
            id=exercise.id,
            code=exercise.code,
            exercise_type=exercise.exercise_type,
            prompt=exercise.prompt,
            instruction=exercise.instruction,
            explanation=None,
            options_json=exercise.options_json,
            content_json=exercise.content_json,
            order_index=exercise.order_index,
        )
        for exercise in lesson.exercises
    ]
    return LessonDetailResponse(
        id=lesson.id,
        code=lesson.code,
        title=lesson.title,
        order_index=lesson.order_index,
        xp_reward=lesson.xp_reward,
        skill_id=lesson.skill_id,
        skill_title=lesson.skill.title,
        exercises=exercises,
    )
