"""Synchronous SQLAlchemy engine and session helpers for SQLite."""

from collections.abc import Generator
from pathlib import Path

from sqlalchemy import create_engine, event, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import get_settings

SQLITE_BUSY_TIMEOUT_MS = 5000


def _ensure_sqlite_parent_directory(database_url: str) -> None:
    """Create the parent folder for a file-backed SQLite URL when missing.

    Args:
        database_url: SQLAlchemy database URL from settings.
    """
    if not database_url.startswith("sqlite:///"):
        return
    sqlite_path = database_url.removeprefix("sqlite:///")
    if sqlite_path in {":memory:", ""}:
        return
    Path(sqlite_path).expanduser().resolve().parent.mkdir(parents=True, exist_ok=True)


def _apply_sqlite_pragmas(dbapi_connection: object, _connection_record: object) -> None:
    """Enable SQLite foreign keys, busy timeout, and WAL on every connection.

    Args:
        dbapi_connection: Raw DB-API connection from the SQLAlchemy pool.
        _connection_record: Unused pool connection record required by the event API.
    """
    cursor = dbapi_connection.cursor()  # type: ignore[attr-defined]
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.execute(f"PRAGMA busy_timeout={SQLITE_BUSY_TIMEOUT_MS}")
    cursor.execute("PRAGMA journal_mode=WAL")
    cursor.close()


def create_sqlite_engine(database_url: str) -> Engine:
    """Build a synchronous SQLite engine with `check_same_thread=False`.

    Args:
        database_url: SQLAlchemy URL, typically `sqlite:///./data/duolingo.db`.

    Returns:
        A configured SQLAlchemy Engine.
    """
    _ensure_sqlite_parent_directory(database_url)
    engine = create_engine(
        database_url,
        connect_args={"check_same_thread": False},
        future=True,
    )
    event.listen(engine, "connect", _apply_sqlite_pragmas)
    return engine


settings = get_settings()
engine = create_sqlite_engine(settings.database_url)
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)


def get_db() -> Generator[Session]:
    """Yield a short-lived SQLAlchemy session for FastAPI dependencies.

    Yields:
        An open Session that is always closed after the request.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def ping_database() -> None:
    """Execute a trivial query so `/health` can verify SQLite readiness.

    Raises:
        Exception: Propagates any connection or query failure to the caller.
    """
    with engine.connect() as connection:
        connection.execute(text("SELECT 1"))
