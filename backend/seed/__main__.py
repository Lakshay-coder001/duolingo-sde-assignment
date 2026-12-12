"""CLI entrypoint: `python -m seed` runs the idempotent seeder against `DATABASE_URL`."""

from app.core.config import get_settings
from app.db.session import SessionLocal

from seed.seed_data import seed_database


def main() -> None:
    """Open a session on the configured SQLite database and seed it."""
    get_settings.cache_clear()
    session = SessionLocal()
    try:
        seed_database(session)
    finally:
        session.close()
    print("Seed completed.")


if __name__ == "__main__":
    main()
