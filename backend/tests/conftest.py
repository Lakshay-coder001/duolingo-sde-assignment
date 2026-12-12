"""Shared Pytest fixtures for API and database tests."""

from collections.abc import Generator
from datetime import UTC, datetime
from pathlib import Path

import pytest
from alembic import command
from alembic.config import Config
from app.db.session import create_sqlite_engine, get_db
from app.main import app
from app.models import (
    Course,
    Exercise,
    Lesson,
    Skill,
    Unit,
    User,
    UserStats,
)
from fastapi.testclient import TestClient
from seed.seed_data import seed_database
from sqlalchemy.orm import Session, sessionmaker


@pytest.fixture
def client() -> Generator[TestClient]:
    """Provide an HTTPX-backed TestClient bound to the application.

    Yields:
        A TestClient for request/response assertions.
    """
    with TestClient(app) as test_client:
        yield test_client


@pytest.fixture
def migrated_database_url(tmp_path: Path, monkeypatch: pytest.MonkeyPatch) -> str:
    """Create a clean SQLite file and apply Alembic migrations to it.

    Args:
        tmp_path: Pytest-provided temporary directory.
        monkeypatch: Used to point `DATABASE_URL` at the temporary file.

    Returns:
        The SQLAlchemy URL for the migrated database.
    """
    database_path = tmp_path / "stage2.db"
    database_url = f"sqlite:///{database_path.as_posix()}"
    monkeypatch.setenv("DATABASE_URL", database_url)

    alembic_config = Config(str(Path(__file__).resolve().parents[1] / "alembic.ini"))
    alembic_config.set_main_option("sqlalchemy.url", database_url)
    command.upgrade(alembic_config, "head")
    return database_url


@pytest.fixture
def db_session(migrated_database_url: str) -> Generator[Session]:
    """Open a SQLAlchemy session against a freshly migrated temporary database.

    Args:
        migrated_database_url: SQLite URL produced by `migrated_database_url`.

    Yields:
        An open Session that is closed after the test.
    """
    engine = create_sqlite_engine(migrated_database_url)
    session_factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    session = session_factory()
    try:
        yield session
    finally:
        session.close()
        engine.dispose()


@pytest.fixture
def seeded_client(migrated_database_url: str) -> Generator[TestClient]:
    """Seed a migrated temporary database and bind the API to that SQLite file.

    Args:
        migrated_database_url: Isolated SQLite URL from `migrated_database_url`.

    Yields:
        A TestClient whose `get_db` dependency uses the seeded database.
    """
    engine = create_sqlite_engine(migrated_database_url)
    session_factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    seed_session = session_factory()
    try:
        seed_database(seed_session)
    finally:
        seed_session.close()

    def override_get_db() -> Generator[Session]:
        """Yield a request session against the seeded temporary database."""
        session = session_factory()
        try:
            yield session
        finally:
            session.close()

    app.dependency_overrides[get_db] = override_get_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()
        engine.dispose()


def utc_now() -> datetime:
    """Return a stable UTC timestamp helper for model fixture rows."""
    return datetime(2026, 12, 12, 4, 0, tzinfo=UTC)


def make_user(session: Session, username: str = "learner") -> User:
    """Insert a learner and default stats row.

    Args:
        session: Open SQLAlchemy session.
        username: Unique username for the inserted user.

    Returns:
        The persisted User, with stats attached.
    """
    user = User(
        username=username,
        display_name=username.title(),
        avatar_color="#58CC02",
        is_default=username == "learner",
        created_at=utc_now(),
        is_active=True,
    )
    user.stats = UserStats()
    session.add(user)
    session.commit()
    session.refresh(user)
    return user


def make_course_graph(session: Session) -> tuple[Course, Unit, Skill, Lesson, Exercise]:
    """Insert a minimal course graph used by relationship and FK tests.

    Args:
        session: Open SQLAlchemy session.

    Returns:
        The created course, unit, skill, lesson, and exercise.
    """
    course = Course(
        code="spanish-basics",
        title="Spanish Basics",
        description="Starter course",
        source_language="English",
        target_language="Spanish",
        is_active=True,
    )
    unit = Unit(
        code="unit-1",
        title="Unit 1",
        description="Foundations",
        theme_color="#58CC02",
        order_index=1,
    )
    skill = Skill(
        code="unit-1-greetings",
        title="Greetings",
        description="Say hello",
        icon_key="hand-wave",
        order_index=1,
        required_previous_skill_id=None,
    )
    lesson = Lesson(
        code="greetings-1",
        title="Greetings 1",
        order_index=1,
        xp_reward=10,
        is_active=True,
    )
    exercise = Exercise(
        code="greetings-1-ex-1",
        exercise_type="multiple_choice",
        prompt="Hello",
        instruction="Choose the translation",
        explanation=None,
        correct_answer_json={"choice_id": "a"},
        options_json={"choices": [{"id": "a", "text": "Hola"}]},
        content_json={"question_text": "Hello"},
        order_index=1,
    )
    course.units.append(unit)
    unit.skills.append(skill)
    skill.lessons.append(lesson)
    lesson.exercises.append(exercise)
    session.add(course)
    session.commit()
    session.refresh(course)
    return course, unit, skill, lesson, exercise
