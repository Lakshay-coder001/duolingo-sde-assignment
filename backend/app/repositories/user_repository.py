"""Queries for the default demo learner and leaderboard rows."""

from sqlalchemy import Select, select
from sqlalchemy.orm import Session, selectinload

from app.models import User, UserStats


def get_default_user(session: Session) -> User | None:
    """Return the active default learner, never assuming a hardcoded primary key.

    Args:
        session: Open SQLAlchemy session.

    Returns:
        The `User` with `is_default=True`, or `None` if seeding has not run.
    """
    statement = (
        select(User)
        .options(selectinload(User.stats))
        .where(User.is_default.is_(True), User.is_active.is_(True))
    )
    return session.scalars(statement).first()


def list_leaderboard_users(session: Session) -> list[User]:
    """Return active learners ordered by `total_xp DESC, id ASC`.

    Args:
        session: Open SQLAlchemy session.

    Returns:
        Users with stats loaded for ranking.
    """
    statement: Select[tuple[User]] = (
        select(User)
        .join(UserStats)
        .options(selectinload(User.stats))
        .where(User.is_active.is_(True))
        .order_by(UserStats.total_xp.desc(), User.id.asc())
    )
    return list(session.scalars(statement).all())
