"""Liveness and readiness routes."""

from fastapi import APIRouter, HTTPException, status

from app.schemas.health import HealthResponse
from app.services.health_service import get_health_status

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def read_health() -> HealthResponse:
    """Return app and database readiness.

    Returns:
        `{"status": "ok", "database": "ok"}` when SQLite accepts a ping.

    Raises:
        HTTPException: 503 when the database is unreachable.
    """
    try:
        return get_health_status()
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail={"detail": str(exc), "code": "DATABASE_UNAVAILABLE"},
        ) from exc
