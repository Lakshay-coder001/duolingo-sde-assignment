"""Stage 6 gamification tests for hearts, streak, goals, and skill unlocks."""

from collections.abc import Callable, Generator
from datetime import UTC, date, datetime, timedelta
from typing import Any

from app.db.session import create_sqlite_engine
from app.dependencies import get_request_utc_now
from app.main import app
from app.models import User, UserSkillProgress, UserStats
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session, sessionmaker

from tests.test_sessions import _complete_all_correct, _open_session, _path_skills

FROZEN_NOW = datetime(2026, 12, 12, 12, 0, tzinfo=UTC)


def _default_stats(session: Session) -> UserStats:
    """Load the default learner stats row."""
    return session.query(UserStats).join(User).filter(User.is_default.is_(True)).one()


def _mutate_default_stats(database_url: str, mutate: Callable[[UserStats], None]) -> None:
    """Apply a stats mutation against the seeded temporary database."""
    engine = create_sqlite_engine(database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    db: Session = factory()
    try:
        mutate(_default_stats(db))
        db.commit()
    finally:
        db.close()
        engine.dispose()


def _read_default_stats(database_url: str) -> dict[str, Any]:
    """Return persisted heart regeneration fields for remainder assertions."""
    engine = create_sqlite_engine(database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    db: Session = factory()
    try:
        stats = _default_stats(db)
        return {
            "hearts": stats.hearts,
            "max_hearts": stats.max_hearts,
            "last_heart_regeneration_at": stats.last_heart_regeneration_at,
            "daily_xp_goal": stats.daily_xp_goal,
            "current_streak": stats.current_streak,
            "longest_streak": stats.longest_streak,
            "last_activity_date": stats.last_activity_date,
        }
    finally:
        db.close()
        engine.dispose()


def _override_clock(frozen_now: datetime) -> Generator[None]:
    """Bind the injectable UTC clock for one request cycle."""

    def _frozen() -> datetime:
        """Return the frozen UTC instant used by this test."""
        return frozen_now

    app.dependency_overrides[get_request_utc_now] = _frozen
    try:
        yield
    finally:
        app.dependency_overrides.pop(get_request_utc_now, None)


def _as_utc(timestamp: datetime | None) -> datetime | None:
    """Treat naive SQLite timestamps as UTC."""
    if timestamp is None:
        return None
    if timestamp.tzinfo is None:
        return timestamp.replace(tzinfo=UTC)
    return timestamp.astimezone(UTC)


def test_lazy_heart_regen_boundaries(seeded_client: TestClient, migrated_database_url: str) -> None:
    """Elapsed 0/29/30/75 minutes preserve remainder and cap at max hearts."""
    regen_started_at = FROZEN_NOW

    def _set_partial_hearts(stats: UserStats) -> None:
        stats.hearts = 2
        stats.max_hearts = 5
        stats.last_heart_regeneration_at = regen_started_at

    _mutate_default_stats(migrated_database_url, _set_partial_hearts)

    for frozen, expected_hearts, expected_next in (
        (FROZEN_NOW, 2, 1800),
        (FROZEN_NOW + timedelta(minutes=29), 2, 60),
        (FROZEN_NOW + timedelta(minutes=30), 3, 1800),
        (FROZEN_NOW + timedelta(minutes=75), 4, 900),
    ):
        for _ in _override_clock(frozen):
            response = seeded_client.get("/api/v1/me/stats")
            assert response.status_code == 200
            body = response.json()
            assert body["hearts"] == expected_hearts
            assert body["next_heart_in_seconds"] == expected_next

    persisted = _read_default_stats(migrated_database_url)
    assert persisted["hearts"] == 4
    assert _as_utc(persisted["last_heart_regeneration_at"]) == regen_started_at + timedelta(
        minutes=60
    )

    def _set_near_cap(stats: UserStats) -> None:
        stats.hearts = 3
        stats.max_hearts = 5
        stats.last_heart_regeneration_at = regen_started_at

    _mutate_default_stats(migrated_database_url, _set_near_cap)
    for _ in _override_clock(FROZEN_NOW + timedelta(minutes=150)):
        capped = seeded_client.get("/api/v1/me/stats")
        assert capped.status_code == 200
        assert capped.json()["hearts"] == 5
        assert capped.json()["next_heart_in_seconds"] is None
    assert _read_default_stats(migrated_database_url)["last_heart_regeneration_at"] is None


def test_practice_restores_one_heart_and_rejects_full(
    seeded_client: TestClient, migrated_database_url: str
) -> None:
    """Practice applies lazy regen first, then restores +1 or returns 409 when full."""

    def _set_missing_hearts(stats: UserStats) -> None:
        stats.hearts = 3
        stats.max_hearts = 5
        stats.last_heart_regeneration_at = FROZEN_NOW

    _mutate_default_stats(migrated_database_url, _set_missing_hearts)
    for _ in _override_clock(FROZEN_NOW + timedelta(minutes=10)):
        refill = seeded_client.post("/api/v1/hearts/practice")
        assert refill.status_code == 200
        assert refill.json()["hearts"] == 4
        assert refill.json()["next_heart_in_seconds"] == 1200

    persisted = _read_default_stats(migrated_database_url)
    assert persisted["hearts"] == 4
    assert _as_utc(persisted["last_heart_regeneration_at"]) == FROZEN_NOW

    def _set_almost_full(stats: UserStats) -> None:
        stats.hearts = 4
        stats.max_hearts = 5
        stats.last_heart_regeneration_at = FROZEN_NOW

    _mutate_default_stats(migrated_database_url, _set_almost_full)
    # Freeze the clock so wall-clock time after FROZEN_NOW cannot lazy-regen
    # the remaining heart and turn this refill into HEARTS_FULL.
    for _ in _override_clock(FROZEN_NOW + timedelta(minutes=10)):
        filled = seeded_client.post("/api/v1/hearts/practice")
        assert filled.status_code == 200
        assert filled.json()["hearts"] == 5
        assert filled.json()["next_heart_in_seconds"] is None
        assert _read_default_stats(migrated_database_url)["last_heart_regeneration_at"] is None

        full = seeded_client.post("/api/v1/hearts/practice")
        assert full.status_code == 409
        assert full.json()["code"] == "HEARTS_FULL"


def test_practice_applies_lazy_regen_before_full_check(
    seeded_client: TestClient, migrated_database_url: str
) -> None:
    """A learner who regenerated to full hearts cannot practice-refill."""

    def _set_regen_to_full(stats: UserStats) -> None:
        stats.hearts = 4
        stats.max_hearts = 5
        stats.last_heart_regeneration_at = FROZEN_NOW

    _mutate_default_stats(migrated_database_url, _set_regen_to_full)
    for _ in _override_clock(FROZEN_NOW + timedelta(minutes=30)):
        response = seeded_client.post("/api/v1/hearts/practice")
        assert response.status_code == 409
        assert response.json()["code"] == "HEARTS_FULL"
        stats = seeded_client.get("/api/v1/me/stats").json()
        assert stats["hearts"] == 5


def test_daily_goal_validation_and_persistence(seeded_client: TestClient) -> None:
    """`PATCH /me/goal` accepts 10..100, rejects out-of-range values, and persists."""
    too_low = seeded_client.patch("/api/v1/me/goal", json={"daily_xp_goal": 9})
    too_high = seeded_client.patch("/api/v1/me/goal", json={"daily_xp_goal": 101})
    assert too_low.status_code == 422
    assert too_high.status_code == 422

    updated = seeded_client.patch("/api/v1/me/goal", json={"daily_xp_goal": 40})
    assert updated.status_code == 200
    assert updated.json()["daily_xp_goal"] == 40
    assert seeded_client.get("/api/v1/me/stats").json()["daily_xp_goal"] == 40

    minimum = seeded_client.patch("/api/v1/me/goal", json={"daily_xp_goal": 10})
    maximum = seeded_client.patch("/api/v1/me/goal", json={"daily_xp_goal": 100})
    assert minimum.status_code == 200
    assert maximum.status_code == 200
    assert maximum.json()["daily_xp_goal"] == 100


def test_streak_same_day_consecutive_and_missed_reset(
    seeded_client: TestClient, migrated_database_url: str
) -> None:
    """UTC streak stays, increments, or resets from the injectable clock."""
    skills = _path_skills(seeded_client)
    food_lesson_id = skills[1]["lessons"][0]["id"]
    greetings_lesson_id = skills[0]["lessons"][0]["id"]

    def _set_streak(
        stats: UserStats, last_activity: date | None, current: int, longest: int
    ) -> None:
        """Assign UTC streak fields for the clock-override cases."""
        stats.current_streak = current
        stats.longest_streak = longest
        stats.last_activity_date = last_activity

    _mutate_default_stats(
        migrated_database_url,
        lambda stats: _set_streak(stats, FROZEN_NOW.date(), 3, 5),
    )
    for _ in _override_clock(FROZEN_NOW):
        same_day = _complete_all_correct(
            seeded_client,
            _open_session(seeded_client, food_lesson_id),
            migrated_database_url,
        )
        assert same_day["stats"]["current_streak"] == 3
        assert same_day["stats"]["longest_streak"] == 5

    next_day = FROZEN_NOW + timedelta(days=1)
    for _ in _override_clock(next_day):
        consecutive = _complete_all_correct(
            seeded_client,
            _open_session(seeded_client, greetings_lesson_id),
            migrated_database_url,
        )
        assert consecutive["stats"]["current_streak"] == 4
        assert consecutive["stats"]["longest_streak"] == 5

    missed_day = next_day + timedelta(days=2)
    for _ in _override_clock(missed_day):
        reset = _complete_all_correct(
            seeded_client,
            _open_session(seeded_client, greetings_lesson_id),
            migrated_database_url,
        )
        assert reset["stats"]["current_streak"] == 1
        assert reset["stats"]["longest_streak"] == 5


def test_completing_skill_unlocks_next_without_replay_double_count(
    seeded_client: TestClient, migrated_database_url: str
) -> None:
    """Finishing every Food lesson awards one crown and unlocks Family; replays do not farm."""
    skills = _path_skills(seeded_client)
    food = skills[1]
    family = skills[2]
    assert food["status"] == "available"
    assert family["status"] == "locked"

    first_complete = _complete_all_correct(
        seeded_client,
        _open_session(seeded_client, food["lessons"][0]["id"]),
        migrated_database_url,
    )
    assert first_complete["xp_awarded"] == 10
    assert first_complete["is_replay"] is False
    path_after_first = _path_skills(seeded_client)
    assert path_after_first[1]["completed_lessons"] == 1
    assert path_after_first[1]["crowns"] == 0
    assert path_after_first[2]["status"] == "locked"

    second_complete = _complete_all_correct(
        seeded_client,
        _open_session(seeded_client, food["lessons"][1]["id"]),
        migrated_database_url,
    )
    assert second_complete["xp_awarded"] == 10
    assert second_complete["skill_progress"]["crowns"] == 1
    assert second_complete["skill_progress"]["is_completed"] is True
    path_after_skill = _path_skills(seeded_client)
    assert path_after_skill[1]["status"] == "completed"
    assert path_after_skill[1]["crowns"] == 1
    assert path_after_skill[1]["completed_lessons"] == path_after_skill[1]["total_lessons"]
    assert path_after_skill[2]["status"] == "available"
    unlocked = seeded_client.get(f"/api/v1/lessons/{family['lessons'][0]['id']}")
    assert unlocked.status_code == 200

    xp_before_replay = seeded_client.get("/api/v1/me/stats").json()["total_xp"]
    replay = _complete_all_correct(
        seeded_client,
        _open_session(seeded_client, food["lessons"][0]["id"]),
        migrated_database_url,
    )
    assert replay["is_replay"] is True
    assert replay["xp_awarded"] == 5
    assert replay["skill_progress"]["crowns"] == 1
    assert replay["skill_progress"]["completed_lessons"] == food["total_lessons"]
    assert seeded_client.get("/api/v1/me/stats").json()["total_xp"] == xp_before_replay + 5
    path_after_replay = _path_skills(seeded_client)
    assert path_after_replay[1]["crowns"] == 1
    assert path_after_replay[1]["completed_lessons"] == path_after_replay[1]["total_lessons"]

    engine = create_sqlite_engine(migrated_database_url)
    factory = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)
    db: Session = factory()
    try:
        progress = (
            db.query(UserSkillProgress)
            .join(User)
            .filter(User.is_default.is_(True), UserSkillProgress.skill_id == food["id"])
            .one()
        )
        assert progress.crowns == 1
        assert progress.is_completed is True
        assert progress.completed_lessons == progress.total_lessons
    finally:
        db.close()
        engine.dispose()
