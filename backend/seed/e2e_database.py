"""Isolated SQLite lifecycle helpers for Playwright E2E.

These helpers refuse to touch `backend/data/duolingo.db`. Playwright starts
FastAPI against `backend/data/e2e-duolingo.db` so the local demo database stays
unchanged.
"""

from __future__ import annotations

import os
import subprocess
import sys
from pathlib import Path

from app.core.clock import get_utc_now
from app.core.config import get_settings
from app.core.constants import (
    DEFAULT_DAILY_XP_GOAL,
    DEFAULT_GEMS,
    MAX_HEARTS,
    SEEDED_DEFAULT_STREAK,
    SEEDED_DEFAULT_TODAY_XP,
    SEEDED_DEFAULT_TOTAL_XP,
)
from app.db.session import create_sqlite_engine
from app.models import (
    DailyActivity,
    LessonSession,
    User,
    UserLessonCompletion,
    UserSkillProgress,
    UserStats,
)
from sqlalchemy import delete, select
from sqlalchemy.orm import Session

from seed.seed_data import seed_database

BACKEND_ROOT = Path(__file__).resolve().parent.parent
E2E_DATABASE_FILENAME = "e2e-duolingo.db"
E2E_DATABASE_PATH = BACKEND_ROOT / "data" / E2E_DATABASE_FILENAME
E2E_DATABASE_URL = f"sqlite:///{E2E_DATABASE_PATH.as_posix()}"
DEMO_DATABASE_FILENAME = "duolingo.db"


def require_e2e_database_url() -> str:
    """Return `DATABASE_URL` only when it points at the isolated E2E SQLite file.

    Returns:
        The configured E2E database URL.

    Raises:
        RuntimeError: If the process is pointed at any other SQLite file.
    """
    get_settings.cache_clear()
    database_url = get_settings().database_url
    normalized = database_url.replace("\\", "/")
    database_name = normalized.rsplit("/", 1)[-1]
    if database_name != E2E_DATABASE_FILENAME:
        raise RuntimeError(
            "E2E database helpers refuse to run unless DATABASE_URL targets "
            f"{E2E_DATABASE_FILENAME}. Received: {database_url}"
        )
    if database_name == DEMO_DATABASE_FILENAME:
        raise RuntimeError("E2E database helpers must not use the demo duolingo.db file.")
    return database_url


def _sqlite_sidecar_paths(database_path: Path) -> list[Path]:
    """Return the SQLite file plus WAL/SHM sidecars for cleanup."""
    return [
        database_path,
        Path(f"{database_path}-wal"),
        Path(f"{database_path}-shm"),
    ]


def prepare_e2e_database() -> str:
    """Create a clean migrated and seeded E2E SQLite database.

    Returns:
        The E2E database URL used by Alembic, seed, and Uvicorn.
    """
    os.environ["DATABASE_URL"] = E2E_DATABASE_URL
    require_e2e_database_url()
    E2E_DATABASE_PATH.parent.mkdir(parents=True, exist_ok=True)
    for sidecar in _sqlite_sidecar_paths(E2E_DATABASE_PATH):
        if sidecar.exists():
            sidecar.unlink()

    subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        cwd=BACKEND_ROOT,
        check=True,
        env={**os.environ, "DATABASE_URL": E2E_DATABASE_URL},
    )

    engine = create_sqlite_engine(E2E_DATABASE_URL)
    with Session(engine) as session:
        seed_database(session)
        session.commit()
    engine.dispose()
    return E2E_DATABASE_URL


def reset_e2e_learner() -> None:
    """Restore the default learner to seeded Stage 3 progress on the E2E database.

    Catalog rows stay in place. Sessions, completions beyond Skill 1, XP, hearts,
    streak, and the daily goal are reset so Playwright scenarios start from a
    known unlocked Food skill.
    """
    database_url = require_e2e_database_url()
    engine = create_sqlite_engine(database_url)
    now_utc = get_utc_now()
    with Session(engine) as session:
        default_user = session.scalars(select(User).where(User.is_default.is_(True))).first()
        if default_user is None:
            seed_database(session)
            session.commit()
            engine.dispose()
            return

        session.execute(delete(LessonSession).where(LessonSession.user_id == default_user.id))
        session.execute(
            delete(UserLessonCompletion).where(UserLessonCompletion.user_id == default_user.id)
        )
        session.execute(
            delete(UserSkillProgress).where(UserSkillProgress.user_id == default_user.id)
        )
        session.execute(delete(DailyActivity).where(DailyActivity.user_id == default_user.id))

        stats = session.scalars(
            select(UserStats).where(UserStats.user_id == default_user.id)
        ).first()
        if stats is None:
            stats = UserStats(user_id=default_user.id)
            session.add(stats)
        stats.total_xp = SEEDED_DEFAULT_TOTAL_XP
        stats.current_streak = SEEDED_DEFAULT_STREAK
        stats.longest_streak = SEEDED_DEFAULT_STREAK
        stats.hearts = MAX_HEARTS
        stats.max_hearts = MAX_HEARTS
        stats.gems = DEFAULT_GEMS
        stats.daily_xp_goal = DEFAULT_DAILY_XP_GOAL
        stats.last_heart_regeneration_at = None
        stats.last_activity_date = now_utc.date()
        session.flush()

        seed_database(session, now_utc=now_utc)
        activity = session.scalars(
            select(DailyActivity).where(
                DailyActivity.user_id == default_user.id,
                DailyActivity.activity_date == now_utc.date(),
            )
        ).first()
        if activity is not None:
            activity.xp_earned = SEEDED_DEFAULT_TODAY_XP
        session.commit()
    engine.dispose()
