"""Queries for lesson sessions and exercise attempts."""

from sqlalchemy import select
from sqlalchemy.orm import Session, selectinload

from app.models import ExerciseAttempt, LessonSession


def list_in_progress_sessions(
    session: Session, user_id: int, lesson_id: int
) -> list[LessonSession]:
    """Return every open session for one learner and lesson.

    Args:
        session: Open SQLAlchemy session.
        user_id: Current learner id.
        lesson_id: Lesson primary key.

    Returns:
        In-progress sessions ordered from oldest to newest.
    """
    statement = (
        select(LessonSession)
        .options(selectinload(LessonSession.attempts), selectinload(LessonSession.lesson))
        .where(
            LessonSession.user_id == user_id,
            LessonSession.lesson_id == lesson_id,
            LessonSession.status == "in_progress",
        )
        .order_by(LessonSession.id.asc())
    )
    return list(session.scalars(statement).all())


def get_in_progress_session(session: Session, user_id: int, lesson_id: int) -> LessonSession | None:
    """Return the learner's open session for a lesson, if one exists.

    Args:
        session: Open SQLAlchemy session.
        user_id: Current learner id.
        lesson_id: Lesson primary key.

    Returns:
        The in-progress `LessonSession`, or `None`.
    """
    open_sessions = list_in_progress_sessions(session, user_id, lesson_id)
    if not open_sessions:
        return None
    return open_sessions[0]


def get_session_for_user(session: Session, session_id: int, user_id: int) -> LessonSession | None:
    """Load a session owned by the current learner.

    Args:
        session: Open SQLAlchemy session.
        session_id: Session primary key.
        user_id: Current learner id.

    Returns:
        The matching session, or `None` when missing or owned by someone else.
    """
    statement = (
        select(LessonSession)
        .options(
            selectinload(LessonSession.attempts),
            selectinload(LessonSession.lesson),
        )
        .where(LessonSession.id == session_id, LessonSession.user_id == user_id)
    )
    return session.scalars(statement).first()


def get_attempt_by_request_id(
    session: Session, session_id: int, request_id: str
) -> ExerciseAttempt | None:
    """Return a previously stored attempt for the idempotency key.

    Args:
        session: Open SQLAlchemy session.
        session_id: Parent session id.
        request_id: Client UUID reused across retries.

    Returns:
        The matching attempt, or `None`.
    """
    statement = select(ExerciseAttempt).where(
        ExerciseAttempt.session_id == session_id,
        ExerciseAttempt.request_id == request_id,
    )
    return session.scalars(statement).first()


def get_attempt_by_exercise_id(
    session: Session, session_id: int, exercise_id: int
) -> ExerciseAttempt | None:
    """Return the attempt already recorded for one exercise in a session.

    Args:
        session: Open SQLAlchemy session.
        session_id: Parent session id.
        exercise_id: Exercise primary key.

    Returns:
        The matching attempt, or `None`.
    """
    statement = select(ExerciseAttempt).where(
        ExerciseAttempt.session_id == session_id,
        ExerciseAttempt.exercise_id == exercise_id,
    )
    return session.scalars(statement).first()
