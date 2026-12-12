"""Application and database readiness checks."""

from app.db.session import ping_database
from app.schemas.health import HealthResponse


def get_health_status() -> HealthResponse:
    """Verify the API process can talk to SQLite.

    Returns:
        A HealthResponse with `status` and `database` both set to `ok` when ready.

    Raises:
        RuntimeError: If the database ping fails.
    """
    try:
        ping_database()
    except Exception as exc:  # noqa: BLE001 - health must convert any DB failure into unreadiness.
        raise RuntimeError("Database is not ready.") from exc
    return HealthResponse(status="ok", database="ok")
