"""CLI: prepare the isolated Playwright SQLite database."""

from seed.e2e_database import prepare_e2e_database


def main() -> None:
    """Migrate and seed `e2e-duolingo.db` without touching the demo database."""
    database_url = prepare_e2e_database()
    print(f"E2E database ready: {database_url}")


if __name__ == "__main__":
    main()
