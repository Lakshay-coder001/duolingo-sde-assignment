"""Injectable UTC clock used by streak, heart, and activity calculations."""

from datetime import UTC, datetime


def get_utc_now() -> datetime:
    """Return the current timezone-aware UTC timestamp.

    Tests can override this FastAPI dependency to simulate consecutive or skipped days.

    Returns:
        `datetime.now(UTC)`.
    """
    return datetime.now(UTC)
