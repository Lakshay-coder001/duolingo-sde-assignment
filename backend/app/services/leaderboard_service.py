"""Deterministic seeded leaderboard ranking."""

from sqlalchemy.orm import Session

from app.models import User
from app.repositories.user_repository import list_leaderboard_users
from app.schemas.stats import LeaderboardEntry, LeaderboardResponse


def get_leaderboard(session: Session, current_user: User) -> LeaderboardResponse:
    """Rank active learners by `total_xp DESC, id ASC`.

    Args:
        session: Open SQLAlchemy session.
        current_user: Default demo learner used to flag `is_current_user`.

    Returns:
        Ranked leaderboard entries.
    """
    entries: list[LeaderboardEntry] = []
    for index, user in enumerate(list_leaderboard_users(session), start=1):
        total_xp = user.stats.total_xp if user.stats is not None else 0
        entries.append(
            LeaderboardEntry(
                rank=index,
                user_id=user.id,
                display_name=user.display_name,
                username=user.username,
                avatar_color=user.avatar_color,
                total_xp=total_xp,
                is_current_user=user.id == current_user.id,
            )
        )
    return LeaderboardResponse(entries=entries)
