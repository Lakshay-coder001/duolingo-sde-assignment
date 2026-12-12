"""Alembic environment that loads ORM metadata and `DATABASE_URL`."""

from logging.config import fileConfig

from alembic import context
from app.core.config import get_settings
from app.db.session import SQLITE_BUSY_TIMEOUT_MS
from app.models import Base
from sqlalchemy import engine_from_config, event, pool

config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


def _configure_database_url() -> None:
    """Point Alembic at the current `DATABASE_URL`, including test overrides."""
    get_settings.cache_clear()
    config.set_main_option("sqlalchemy.url", get_settings().database_url)


def _apply_sqlite_pragmas(dbapi_connection: object, _connection_record: object) -> None:
    """Enable the same SQLite pragmas used by the application engine.

    Args:
        dbapi_connection: Raw DB-API connection from the migration engine.
        _connection_record: Unused pool connection record required by the event API.
    """
    cursor = dbapi_connection.cursor()  # type: ignore[attr-defined]
    cursor.execute("PRAGMA foreign_keys=ON")
    cursor.execute(f"PRAGMA busy_timeout={SQLITE_BUSY_TIMEOUT_MS}")
    cursor.execute("PRAGMA journal_mode=WAL")
    cursor.close()


def run_migrations_offline() -> None:
    """Run migrations without a live DB-API connection.

    Emits SQL using the configured database URL and model metadata.
    """
    _configure_database_url()
    url = config.get_main_option("sqlalchemy.url")
    context.configure(
        url=url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        render_as_batch=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online() -> None:
    """Run migrations against a live SQLite connection.

    Uses a NullPool engine, enables SQLite pragmas, and applies revisions in a transaction.
    """
    _configure_database_url()
    connectable = engine_from_config(
        config.get_section(config.config_ini_section, {}),
        prefix="sqlalchemy.",
        poolclass=pool.NullPool,
    )
    event.listen(connectable, "connect", _apply_sqlite_pragmas)

    with connectable.connect() as connection:
        context.configure(
            connection=connection,
            target_metadata=target_metadata,
            render_as_batch=True,
        )

        with context.begin_transaction():
            context.run_migrations()


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
