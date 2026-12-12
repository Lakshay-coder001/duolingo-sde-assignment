"""FastAPI dependencies for the database session, UTC clock, and default learner."""

from datetime import datetime
from typing import Annotated

from fastapi import Depends, status
from sqlalchemy.orm import Session

from app.core.clock import get_utc_now
from app.core.errors import raise_api_error
from app.db.session import get_db
from app.models import User
from app.repositories.user_repository import get_default_user

DbSession = Annotated[Session, Depends(get_db)]


def get_current_user(session: DbSession) -> User:
    """Resolve the demo learner via `User.is_default == True`.

    Args:
        session: Request-scoped SQLAlchemy session.

    Returns:
        The active default learner.

    Raises:
        HTTPException: 503 when seed data has not created a default learner.
    """
    user = get_default_user(session)
    if user is None:
        raise_api_error(
            status.HTTP_503_SERVICE_UNAVAILABLE,
            "Default learner is not available.",
            "DEFAULT_USER_MISSING",
        )
    return user


def get_request_utc_now() -> datetime:
    """Expose the injectable UTC clock as a FastAPI dependency."""
    return get_utc_now()
