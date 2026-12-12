"""Queries for courses, path graphs, and sanitized lesson reads."""

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import Course, Lesson, Skill, Unit


def list_courses(session: Session) -> list[Course]:
    """Return seeded courses ordered by id.

    Args:
        session: Open SQLAlchemy session.

    Returns:
        All course rows.
    """
    return list(session.scalars(select(Course).order_by(Course.id.asc())).all())


def get_course_path_graph(session: Session, course_id: int) -> Course | None:
    """Load a course with units, skills, and lessons for the path endpoint.

    Args:
        session: Open SQLAlchemy session.
        course_id: Course primary key.

    Returns:
        The course graph, or `None` when missing.
    """
    statement = (
        select(Course)
        .options(selectinload(Course.units).selectinload(Unit.skills).selectinload(Skill.lessons))
        .where(Course.id == course_id)
    )
    return session.scalars(statement).first()


def get_lesson_with_exercises(session: Session, lesson_id: int) -> Lesson | None:
    """Load a lesson, its skill, and ordered exercises.

    Args:
        session: Open SQLAlchemy session.
        lesson_id: Lesson primary key.

    Returns:
        The lesson row, or `None` when missing.
    """
    statement = (
        select(Lesson)
        .options(
            selectinload(Lesson.exercises),
            selectinload(Lesson.skill).selectinload(Skill.unit),
        )
        .where(Lesson.id == lesson_id)
    )
    return session.scalars(statement).first()


def list_active_lessons_for_skill(session: Session, skill_id: int) -> list[Lesson]:
    """Return active lessons for one skill in path order.

    Args:
        session: Open SQLAlchemy session.
        skill_id: Skill primary key.

    Returns:
        Active lessons ordered by `order_index`.
    """
    statement = (
        select(Lesson)
        .where(Lesson.skill_id == skill_id, Lesson.is_active.is_(True))
        .order_by(Lesson.order_index.asc(), Lesson.id.asc())
    )
    return list(session.scalars(statement).all())
