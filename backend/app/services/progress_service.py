"""Skill unlock, path status, and progress assembly for read APIs."""

from sqlalchemy.orm import Session

from app.models import Course, Lesson, Skill, UserSkillProgress
from app.repositories.progress_repository import (
    list_completed_lesson_ids,
    list_skill_progress_rows,
)
from app.schemas.course import CoursePathResponse, CourseSummary, PathLesson, PathSkill, PathUnit
from app.schemas.stats import ProgressResponse, SkillProgressItem

SKILL_STATUS_COMPLETED = "completed"
SKILL_STATUS_AVAILABLE = "available"
SKILL_STATUS_LOCKED = "locked"
CROWN_COMPLETED = 1
CROWN_INCOMPLETE = 0


def _active_lessons(skill: Skill) -> list[Lesson]:
    """Return active lessons for a skill in path order."""
    return [lesson for lesson in skill.lessons if lesson.is_active]


def is_skill_unlocked(
    skill: Skill,
    completed_lesson_ids: set[int],
    skills_by_id: dict[int, Skill],
) -> bool:
    """A skill unlocks when it has no predecessor or every active previous lesson is done.

    Args:
        skill: Skill being evaluated.
        completed_lesson_ids: Lessons present in `UserLessonCompletion`.
        skills_by_id: All course skills keyed by id.

    Returns:
        Whether the learner may open this skill's lessons.
    """
    if skill.required_previous_skill_id is None:
        return True
    previous_skill = skills_by_id.get(skill.required_previous_skill_id)
    if previous_skill is None:
        return False
    previous_lessons = _active_lessons(previous_skill)
    if not previous_lessons:
        return False
    return all(lesson.id in completed_lesson_ids for lesson in previous_lessons)


def skill_status_for_learner(
    skill: Skill,
    completed_lesson_ids: set[int],
    skills_by_id: dict[int, Skill],
) -> str:
    """Map unlock + completion into `completed`, `available`, or `locked`.

    Args:
        skill: Skill being evaluated.
        completed_lesson_ids: Lessons present in `UserLessonCompletion`.
        skills_by_id: All course skills keyed by id.

    Returns:
        Path status string.
    """
    if not is_skill_unlocked(skill, completed_lesson_ids, skills_by_id):
        return SKILL_STATUS_LOCKED
    active_lessons = _active_lessons(skill)
    if active_lessons and all(lesson.id in completed_lesson_ids for lesson in active_lessons):
        return SKILL_STATUS_COMPLETED
    return SKILL_STATUS_AVAILABLE


def next_lesson_id_for_skill(
    skill: Skill,
    status: str,
    completed_lesson_ids: set[int],
) -> int | None:
    """Pick the lesson a START/PRACTICE action should open.

    Args:
        skill: Skill node.
        status: Computed path status.
        completed_lesson_ids: Lessons present in `UserLessonCompletion`.

    Returns:
        Next incomplete lesson, the first lesson for replay, or `None` when locked.
    """
    if status == SKILL_STATUS_LOCKED:
        return None
    active_lessons = _active_lessons(skill)
    if not active_lessons:
        return None
    for lesson in active_lessons:
        if lesson.id not in completed_lesson_ids:
            return lesson.id
    return active_lessons[0].id


def _progress_counts(
    skill: Skill,
    completed_lesson_ids: set[int],
    stored: UserSkillProgress | None,
) -> tuple[int, int, int, bool]:
    """Prefer stored progress, otherwise derive counts from completions."""
    active_lessons = _active_lessons(skill)
    total_lessons = stored.total_lessons if stored is not None else len(active_lessons)
    completed_lessons = sum(1 for lesson in active_lessons if lesson.id in completed_lesson_ids)
    is_completed = bool(active_lessons) and completed_lessons == len(active_lessons)
    if stored is not None:
        crowns = stored.crowns
        is_completed = stored.is_completed or is_completed
    else:
        crowns = CROWN_COMPLETED if is_completed else CROWN_INCOMPLETE
    return completed_lessons, total_lessons, crowns, is_completed


def build_course_path(session: Session, course: Course, user_id: int) -> CoursePathResponse:
    """Assemble the learning-path payload for the current learner.

    Args:
        session: Open SQLAlchemy session.
        course: Course graph with units, skills, and lessons loaded.
        user_id: Current learner id.

    Returns:
        Units and skills with completed/available/locked states.
    """
    completed_lesson_ids = list_completed_lesson_ids(session, user_id)
    stored_progress = {row.skill_id: row for row in list_skill_progress_rows(session, user_id)}
    skills_by_id = {skill.id: skill for unit in course.units for skill in unit.skills}

    units: list[PathUnit] = []
    for unit in course.units:
        path_skills: list[PathSkill] = []
        for skill in unit.skills:
            status = skill_status_for_learner(skill, completed_lesson_ids, skills_by_id)
            completed_lessons, total_lessons, crowns, _is_completed = _progress_counts(
                skill,
                completed_lesson_ids,
                stored_progress.get(skill.id),
            )
            path_skills.append(
                PathSkill(
                    id=skill.id,
                    code=skill.code,
                    title=skill.title,
                    description=skill.description,
                    icon_key=skill.icon_key,
                    order_index=skill.order_index,
                    status=status,  # type: ignore[arg-type]
                    crowns=crowns,
                    completed_lessons=completed_lessons,
                    total_lessons=total_lessons,
                    next_lesson_id=next_lesson_id_for_skill(skill, status, completed_lesson_ids),
                    lessons=[
                        PathLesson(
                            id=lesson.id,
                            title=lesson.title,
                            order_index=lesson.order_index,
                            xp_reward=lesson.xp_reward,
                            is_completed=lesson.id in completed_lesson_ids,
                        )
                        for lesson in skill.lessons
                        if lesson.is_active
                    ],
                )
            )
        units.append(
            PathUnit(
                id=unit.id,
                code=unit.code,
                title=unit.title,
                description=unit.description,
                theme_color=unit.theme_color,
                order_index=unit.order_index,
                skills=path_skills,
            )
        )

    return CoursePathResponse(
        course=CourseSummary.model_validate(course),
        units=units,
    )


def build_progress_summary(session: Session, course: Course, user_id: int) -> ProgressResponse:
    """Return completed lesson ids and per-skill progress for `/me/progress`.

    Args:
        session: Open SQLAlchemy session.
        course: Course graph used to order skills.
        user_id: Current learner id.

    Returns:
        Progress summary for the seeded course.
    """
    completed_lesson_ids = list_completed_lesson_ids(session, user_id)
    stored_progress = {row.skill_id: row for row in list_skill_progress_rows(session, user_id)}
    skills: list[SkillProgressItem] = []
    for unit in course.units:
        for skill in unit.skills:
            completed_lessons, total_lessons, crowns, is_completed = _progress_counts(
                skill,
                completed_lesson_ids,
                stored_progress.get(skill.id),
            )
            skills.append(
                SkillProgressItem(
                    skill_id=skill.id,
                    skill_code=skill.code,
                    completed_lessons=completed_lessons,
                    total_lessons=total_lessons,
                    crowns=crowns,
                    is_completed=is_completed,
                )
            )
    return ProgressResponse(
        completed_lesson_ids=sorted(completed_lesson_ids),
        skills=skills,
    )
