"""CLI: reset default-learner progress on the isolated Playwright database."""

from seed.e2e_database import reset_e2e_learner


def main() -> None:
    """Restore seeded learner progress before the next Playwright scenario."""
    reset_e2e_learner()
    print("E2E learner reset.")


if __name__ == "__main__":
    main()
