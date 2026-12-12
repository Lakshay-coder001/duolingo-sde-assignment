"""Read-API schemas for courses and the learning path."""

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field

SkillStatus = Literal["completed", "available", "locked"]


class CourseSummary(BaseModel):
    """Public course listing row."""

    model_config = ConfigDict(from_attributes=True)

    id: int
    code: str
    title: str
    description: str
    source_language: str
    target_language: str
    is_active: bool


class PathLesson(BaseModel):
    """One ordered lesson chip on a skill node."""

    id: int
    title: str
    order_index: int
    xp_reward: int
    is_completed: bool


class PathSkill(BaseModel):
    """One path node with unlock state, crowns, and nested lessons."""

    id: int
    code: str
    title: str
    description: str
    icon_key: str
    order_index: int
    status: SkillStatus
    crowns: int
    completed_lessons: int
    total_lessons: int
    next_lesson_id: int | None
    lessons: list[PathLesson]


class PathUnit(BaseModel):
    """A themed unit banner plus its ordered skills."""

    id: int
    code: str
    title: str
    description: str
    theme_color: str
    order_index: int
    skills: list[PathSkill]


class CoursePathResponse(BaseModel):
    """Full learning-path payload for one course."""

    course: CourseSummary
    units: list[PathUnit]


class CourseListResponse(BaseModel):
    """Wrapper for `GET /api/v1/courses`."""

    courses: list[CourseSummary] = Field(default_factory=list)
