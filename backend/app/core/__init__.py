"""Application configuration and shared core utilities."""

from app.core.clock import get_utc_now
from app.core.config import Settings, get_settings
from app.core.constants import HEART_REGEN_MINUTES, MAX_HEARTS, REPLAY_XP_REWARD

__all__ = [
    "HEART_REGEN_MINUTES",
    "MAX_HEARTS",
    "REPLAY_XP_REWARD",
    "Settings",
    "get_settings",
    "get_utc_now",
]
