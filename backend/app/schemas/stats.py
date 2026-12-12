"""Learner stats, progress, profile, and leaderboard response schemas."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class DailyGoalUpdateRequest(BaseModel):
    """`PATCH /api/v1/me/goal` body. The allowed range is `10..100`."""

    model_config = ConfigDict(extra="forbid")

    daily_xp_goal: int = Field(ge=10, le=100)


class LearnerStats(BaseModel):
    """Authoritative stats after lazy heart regeneration."""

    total_xp: int
    current_streak: int
    longest_streak: int
    hearts: int
    max_hearts: int
    next_heart_in_seconds: int | None
    gems: int
    daily_xp_goal: int
    today_xp: int


class SkillProgressItem(BaseModel):
    """Persisted or derived skill progress for `/me/progress`."""

    skill_id: int
    skill_code: str
    completed_lessons: int
    total_lessons: int
    crowns: int
    is_completed: bool


class ProgressResponse(BaseModel):
    """`GET /api/v1/me/progress` summary."""

    completed_lesson_ids: list[int]
    skills: list[SkillProgressItem]


class UserPublicProfile(BaseModel):
    """Identity fields shown on profile and leaderboard rows."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    display_name: str
    avatar_color: str
    created_at: datetime


class MilestoneCard(BaseModel):
    """Derived profile milestone. This is not a full badge-unlock engine."""

    id: str
    title: str
    description: str
    achieved: bool


class ProfileResponse(BaseModel):
    """`GET /api/v1/profile` summary used later by the Profile screen."""

    user: UserPublicProfile
    stats: LearnerStats
    completed_skills_count: int
    total_lessons_completed: int
    milestones: list[MilestoneCard]


class LeaderboardEntry(BaseModel):
    """One ranked leaderboard row."""

    rank: int
    user_id: int
    display_name: str
    username: str
    avatar_color: str
    total_xp: int
    is_current_user: bool


class LeaderboardResponse(BaseModel):
    """`GET /api/v1/leaderboard` ordered by XP then id."""

    entries: list[LeaderboardEntry] = Field(default_factory=list)
