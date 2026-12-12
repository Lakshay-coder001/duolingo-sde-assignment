"""Stage 2 tests for SQLite pragmas, foreign keys, uniqueness, and relationships."""

from datetime import date

import pytest
from app.core.clock import get_utc_now
from app.db.session import get_db
from app.models import (
    DailyActivity,
    ExerciseAttempt,
    LessonSession,
    UserLessonCompletion,
    UserSkillProgress,
    UserStats,
)
from sqlalchemy import inspect, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from tests.conftest import make_course_graph, make_user, utc_now


def test_sqlite_pragmas_are_enabled(db_session: Session) -> None:
    """Every application connection must enable FK checks, busy timeout, and WAL."""
    foreign_keys = db_session.execute(text("PRAGMA foreign_keys")).scalar_one()
    busy_timeout = db_session.execute(text("PRAGMA busy_timeout")).scalar_one()
    journal_mode = str(db_session.execute(text("PRAGMA journal_mode")).scalar_one()).lower()

    assert foreign_keys == 1
    assert busy_timeout == 5000
    assert journal_mode == "wal"


def test_migrated_schema_contains_required_tables(db_session: Session) -> None:
    """A clean Alembic upgrade must create every §5 table."""
    table_names = set(inspect(db_session.get_bind()).get_table_names())
    assert table_names >= {
        "users",
        "user_stats",
        "courses",
        "units",
        "skills",
        "lessons",
        "exercises",
        "lesson_sessions",
        "exercise_attempts",
        "user_lesson_completions",
        "user_skill_progress",
        "daily_activities",
        "alembic_version",
    }


def test_foreign_key_rejects_orphan_user_stats(db_session: Session) -> None:
    """`user_stats.user_id` must reference an existing user."""
    db_session.add(UserStats(user_id=999))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


def test_deleting_course_cascades_to_units(db_session: Session) -> None:
    """Deleting a course must cascade to its units when foreign keys are enforced."""
    course, unit, _skill, _lesson, _exercise = make_course_graph(db_session)
    unit_id = unit.id
    db_session.delete(course)
    db_session.commit()

    remaining_units = db_session.execute(
        text("SELECT COUNT(*) FROM units WHERE id = :unit_id"),
        {"unit_id": unit_id},
    ).scalar_one()
    assert remaining_units == 0


def test_unique_username_is_enforced(db_session: Session) -> None:
    """Two learners cannot share the same username."""
    make_user(db_session, username="learner")
    with pytest.raises(IntegrityError):
        make_user(db_session, username="learner")
    db_session.rollback()


def test_unique_user_stats_per_user(db_session: Session) -> None:
    """Each learner may have only one stats row."""
    user = make_user(db_session)
    db_session.add(UserStats(user_id=user.id))
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


def test_exercise_attempt_unique_request_and_exercise(db_session: Session) -> None:
    """Attempts are unique on `(session_id, request_id)` and `(session_id, exercise_id)`."""
    user = make_user(db_session)
    _course, _unit, _skill, lesson, exercise = make_course_graph(db_session)
    lesson_session = LessonSession(
        user_id=user.id,
        lesson_id=lesson.id,
        status="in_progress",
        started_at=utc_now(),
    )
    db_session.add(lesson_session)
    db_session.commit()

    first_attempt = ExerciseAttempt(
        session_id=lesson_session.id,
        exercise_id=exercise.id,
        request_id="req-1",
        submitted_answer_json={"choice_id": "a"},
        is_correct=True,
        answered_at=utc_now(),
    )
    db_session.add(first_attempt)
    db_session.commit()

    db_session.add(
        ExerciseAttempt(
            session_id=lesson_session.id,
            exercise_id=exercise.id,
            request_id="req-1",
            submitted_answer_json={"choice_id": "b"},
            is_correct=False,
            answered_at=utc_now(),
        )
    )
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    db_session.add(
        ExerciseAttempt(
            session_id=lesson_session.id,
            exercise_id=exercise.id,
            request_id="req-2",
            submitted_answer_json={"choice_id": "b"},
            is_correct=False,
            answered_at=utc_now(),
        )
    )
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


def test_progress_uniqueness_guards(db_session: Session) -> None:
    """Lesson completions, skill progress, and daily activity rows are unique per learner."""
    user = make_user(db_session)
    _course, _unit, skill, lesson, _exercise = make_course_graph(db_session)

    db_session.add(
        UserLessonCompletion(
            user_id=user.id,
            lesson_id=lesson.id,
            first_completed_at=utc_now(),
            completions_count=1,
        )
    )
    db_session.add(
        UserSkillProgress(
            user_id=user.id,
            skill_id=skill.id,
            completed_lessons=1,
            total_lessons=1,
            crowns=1,
            is_completed=True,
            updated_at=utc_now(),
        )
    )
    db_session.add(
        DailyActivity(
            user_id=user.id,
            activity_date=date(2026, 12, 12),
            xp_earned=10,
        )
    )
    db_session.commit()

    db_session.add(
        UserLessonCompletion(
            user_id=user.id,
            lesson_id=lesson.id,
            first_completed_at=utc_now(),
            completions_count=2,
        )
    )
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    db_session.add(
        UserSkillProgress(
            user_id=user.id,
            skill_id=skill.id,
            completed_lessons=1,
            total_lessons=1,
            crowns=1,
            is_completed=True,
            updated_at=utc_now(),
        )
    )
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()

    db_session.add(
        DailyActivity(
            user_id=user.id,
            activity_date=date(2026, 12, 12),
            xp_earned=20,
        )
    )
    with pytest.raises(IntegrityError):
        db_session.commit()
    db_session.rollback()


def test_relationships_load_course_graph_and_user_stats(db_session: Session) -> None:
    """ORM relationships must traverse course content and the user/stats pair."""
    user = make_user(db_session)
    course, unit, skill, lesson, exercise = make_course_graph(db_session)

    db_session.refresh(user)
    db_session.refresh(course)

    assert user.stats is not None
    assert user.stats.hearts == 5
    assert course.units[0].id == unit.id
    assert course.units[0].skills[0].id == skill.id
    assert course.units[0].skills[0].lessons[0].id == lesson.id
    assert course.units[0].skills[0].lessons[0].exercises[0].id == exercise.id
    assert exercise.lesson.skill.unit.course.code == "spanish-basics"


def test_get_db_yields_and_closes_session() -> None:
    """`get_db` must yield a usable session for FastAPI dependencies."""
    generator = get_db()
    session = next(generator)
    assert session.execute(text("SELECT 1")).scalar_one() == 1
    generator.close()


def test_get_utc_now_returns_timezone_aware_utc() -> None:
    """The injectable clock must return an aware UTC datetime."""
    now = get_utc_now()
    offset = now.utcoffset()
    assert now.tzinfo is not None
    assert offset is not None
    assert offset.total_seconds() == 0
