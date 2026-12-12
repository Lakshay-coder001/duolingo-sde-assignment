"""Seeded leaderboard route."""

from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.dependencies import get_current_user
from app.models import User
from app.schemas.stats import LeaderboardResponse
from app.services.leaderboard_service import get_leaderboard

router = APIRouter(prefix="/api/v1", tags=["leaderboard"])


@router.get("/leaderboard", response_model=LeaderboardResponse)
def read_leaderboard(
    session: Annotated[Session, Depends(get_db)],
    current_user: Annotated[User, Depends(get_current_user)],
) -> LeaderboardResponse:
    """Return the seeded leaderboard sorted by XP then user id.

    Args:
        session: Request-scoped SQLAlchemy session.
        current_user: Default demo learner.

    Returns:
        Ranked entries including `is_current_user`.
    """
    return get_leaderboard(session, current_user)
