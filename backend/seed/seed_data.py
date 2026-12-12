"""Idempotent course, learner, and initial-progress seeding keyed by stable slugs."""

from datetime import datetime
from typing import Any

from app.core.clock import get_utc_now
from app.core.constants import (
    DEFAULT_DAILY_XP_GOAL,
    DEFAULT_GEMS,
    MAX_HEARTS,
    SEEDED_DEFAULT_STREAK,
    SEEDED_DEFAULT_TODAY_XP,
    SEEDED_DEFAULT_TOTAL_XP,
)
from app.models import (
    Course,
    DailyActivity,
    Exercise,
    Lesson,
    Skill,
    Unit,
    User,
    UserLessonCompletion,
    UserSkillProgress,
    UserStats,
)
from app.schemas.exercise import ExercisePayload
from sqlalchemy import select
from sqlalchemy.orm import Session

from seed.catalog import (
    COURSE,
    DEFAULT_LEARNER,
    INITIAL_COMPLETED_SKILL_CODE,
    LEADERBOARD_LEARNERS,
    LESSON_XP_REWARD,
    SKILLS,
    UNITS,
    lesson_exercises,
)


def _upsert_by_code(session: Session, model: type[Any], code: str, values: dict[str, Any]) -> Any:
    """Insert or update a content row identified by its unique `code` slug.

    Args:
        session: Open SQLAlchemy session.
        model: ORM class with a `code` column.
        code: Stable slug.
        values: Fields to set on insert or refresh on re-seed.

    Returns:
        The persisted ORM instance.
    """
    row = session.scalars(select(model).where(model.code == code)).first()
    if row is None:
        row = model(code=code, **values)
        session.add(row)
    else:
        for field_name, field_value in values.items():
            setattr(row, field_name, field_value)
    session.flush()
    return row


def _validate_exercise(payload: dict[str, Any]) -> None:
    """Reject a catalog exercise that does not match the §7 Pydantic contract.

    Args:
        payload: Catalog exercise dictionary.

    Raises:
        ValidationError: If the payload is malformed.
    """
    ExercisePayload.model_validate(
        {
            "exercise_type": payload["exercise_type"],
            "content_json": payload["content_json"],
            "options_json": payload["options_json"],
            "correct_answer_json": payload["correct_answer_json"],
        }
    )


def _seed_course_graph(session: Session) -> tuple[Course, dict[str, Skill], dict[str, Lesson]]:
    """Upsert the Spanish course, units, skills, lessons, and validated exercises.

    Returns:
        The course plus skill and lesson maps keyed by code.
    """
    course = _upsert_by_code(
        session,
        Course,
        COURSE["code"],
        {key: value for key, value in COURSE.items() if key != "code"},
    )
    units_by_code: dict[str, Unit] = {}
    for unit_payload in UNITS:
        unit = _upsert_by_code(
            session,
            Unit,
            unit_payload["code"],
            {
                "course_id": course.id,
                "title": unit_payload["title"],
                "description": unit_payload["description"],
                "theme_color": unit_payload["theme_color"],
                "order_index": unit_payload["order_index"],
            },
        )
        units_by_code[unit.code] = unit

    skills_by_code: dict[str, Skill] = {}
    lessons_by_code: dict[str, Lesson] = {}
    for skill_payload in SKILLS:
        unit = units_by_code[skill_payload["unit_code"]]
        skill = _upsert_by_code(
            session,
            Skill,
            skill_payload["code"],
            {
                "unit_id": unit.id,
                "title": skill_payload["title"],
                "description": skill_payload["description"],
                "icon_key": skill_payload["icon_key"],
                "order_index": skill_payload["order_index"],
            },
        )
        skills_by_code[skill.code] = skill
        for lesson_payload in skill_payload["lessons"]:
            lesson = _upsert_by_code(
                session,
                Lesson,
                lesson_payload["code"],
                {
                    "skill_id": skill.id,
                    "title": lesson_payload["title"],
                    "order_index": lesson_payload["order_index"],
                    "xp_reward": LESSON_XP_REWARD,
                    "is_active": True,
                },
            )
            lessons_by_code[lesson.code] = lesson
            for exercise_payload in lesson_exercises(lesson.code, skill.title):
                _validate_exercise(exercise_payload)
                _upsert_by_code(
                    session,
                    Exercise,
                    exercise_payload["code"],
                    {
                        "lesson_id": lesson.id,
                        "exercise_type": exercise_payload["exercise_type"],
                        "prompt": exercise_payload["prompt"],
                        "instruction": exercise_payload["instruction"],
                        "explanation": exercise_payload["explanation"],
                        "correct_answer_json": exercise_payload["correct_answer_json"],
                        "options_json": exercise_payload["options_json"],
                        "content_json": exercise_payload["content_json"],
                        "order_index": int(exercise_payload["code"].rsplit("-", 1)[-1]),
                    },
                )

    for skill_payload in SKILLS:
        previous_code = skill_payload["previous_skill_code"]
        skill = skills_by_code[skill_payload["code"]]
        skill.required_previous_skill_id = (
            skills_by_code[previous_code].id if previous_code is not None else None
        )
    session.flush()
    return course, skills_by_code, lessons_by_code


def _get_or_create_user(
    session: Session,
    *,
    username: str,
    display_name: str,
    avatar_color: str,
    is_default: bool,
    now_utc: datetime,
) -> User:
    """Upsert a learner identity without creating a duplicate username."""
    user = session.scalars(select(User).where(User.username == username)).first()
    if user is None:
        user = User(
            username=username,
            display_name=display_name,
            avatar_color=avatar_color,
            is_default=is_default,
            created_at=now_utc,
            is_active=True,
        )
        session.add(user)
        session.flush()
    else:
        user.display_name = display_name
        user.avatar_color = avatar_color
        user.is_default = is_default
        user.is_active = True
        session.flush()
    return user


def _ensure_stats(
    session: Session,
    user: User,
    *,
    total_xp: int,
    current_streak: int,
    longest_streak: int,
    last_activity_date: Any,
    overwrite_existing: bool,
) -> UserStats:
    """Create stats on first seed. Later re-seeds keep live XP/hearts/streak."""
    stats = session.scalars(select(UserStats).where(UserStats.user_id == user.id)).first()
    if stats is None:
        stats = UserStats(
            user_id=user.id,
            total_xp=total_xp,
            current_streak=current_streak,
            longest_streak=longest_streak,
            hearts=MAX_HEARTS,
            max_hearts=MAX_HEARTS,
            gems=DEFAULT_GEMS,
            daily_xp_goal=DEFAULT_DAILY_XP_GOAL,
            last_heart_regeneration_at=None,
            last_activity_date=last_activity_date,
        )
        session.add(stats)
        session.flush()
        return stats
    if overwrite_existing:
        stats.total_xp = total_xp
        stats.current_streak = current_streak
        stats.longest_streak = longest_streak
        stats.hearts = MAX_HEARTS
        stats.max_hearts = MAX_HEARTS
        stats.gems = DEFAULT_GEMS
        stats.last_activity_date = last_activity_date
        session.flush()
    return stats


def _ensure_default_progress(
    session: Session,
    user: User,
    skills_by_code: dict[str, Skill],
    lessons_by_code: dict[str, Lesson],
    now_utc: datetime,
) -> None:
    """Give the default learner Skill 1 completions without clobbering later play.

    Completions and the Skill 1 progress row are inserted only when missing.
    Progress rows for remaining skills are created at zero so the path can read crowns.
    """
    completed_skill = skills_by_code[INITIAL_COMPLETED_SKILL_CODE]
    completed_lessons = [
        lesson for lesson in lessons_by_code.values() if lesson.skill_id == completed_skill.id
    ]
    for lesson in completed_lessons:
        existing = session.scalars(
            select(UserLessonCompletion).where(
                UserLessonCompletion.user_id == user.id,
                UserLessonCompletion.lesson_id == lesson.id,
            )
        ).first()
        if existing is None:
            session.add(
                UserLessonCompletion(
                    user_id=user.id,
                    lesson_id=lesson.id,
                    first_completed_at=now_utc,
                    completions_count=1,
                )
            )

    for skill in skills_by_code.values():
        active_count = sum(1 for lesson in lessons_by_code.values() if lesson.skill_id == skill.id)
        existing_progress = session.scalars(
            select(UserSkillProgress).where(
                UserSkillProgress.user_id == user.id,
                UserSkillProgress.skill_id == skill.id,
            )
        ).first()
        if existing_progress is not None:
            continue
        is_initial_skill = skill.code == INITIAL_COMPLETED_SKILL_CODE
        session.add(
            UserSkillProgress(
                user_id=user.id,
                skill_id=skill.id,
                completed_lessons=active_count if is_initial_skill else 0,
                total_lessons=active_count,
                crowns=1 if is_initial_skill else 0,
                is_completed=is_initial_skill,
                updated_at=now_utc,
            )
        )

    today = now_utc.date()
    activity = session.scalars(
        select(DailyActivity).where(
            DailyActivity.user_id == user.id,
            DailyActivity.activity_date == today,
        )
    ).first()
    if activity is None:
        session.add(
            DailyActivity(
                user_id=user.id,
                activity_date=today,
                xp_earned=SEEDED_DEFAULT_TODAY_XP,
            )
        )
    session.flush()


def seed_database(session: Session, now_utc: datetime | None = None) -> None:
    """Idempotently seed course content, leaderboard learners, and default progress.

    Re-running this function updates catalog fields by stable `code`/`username`
    and inserts missing rows. It does not duplicate unique slugs or reset a
    learner's later XP, hearts, or completions.

    Args:
        session: Open SQLAlchemy session.
        now_utc: Optional clock override for tests.
    """
    clock = now_utc if now_utc is not None else get_utc_now()
    _course, skills_by_code, lessons_by_code = _seed_course_graph(session)

    default_user = _get_or_create_user(
        session,
        username=DEFAULT_LEARNER["username"],
        display_name=DEFAULT_LEARNER["display_name"],
        avatar_color=DEFAULT_LEARNER["avatar_color"],
        is_default=True,
        now_utc=clock,
    )
    _ensure_stats(
        session,
        default_user,
        total_xp=SEEDED_DEFAULT_TOTAL_XP,
        current_streak=SEEDED_DEFAULT_STREAK,
        longest_streak=SEEDED_DEFAULT_STREAK,
        last_activity_date=clock.date(),
        overwrite_existing=False,
    )
    _ensure_default_progress(session, default_user, skills_by_code, lessons_by_code, clock)

    for learner in LEADERBOARD_LEARNERS:
        user = _get_or_create_user(
            session,
            username=learner["username"],
            display_name=learner["display_name"],
            avatar_color=learner["avatar_color"],
            is_default=False,
            now_utc=clock,
        )
        _ensure_stats(
            session,
            user,
            total_xp=learner["total_xp"],
            current_streak=0,
            longest_streak=0,
            last_activity_date=None,
            overwrite_existing=False,
        )

    session.commit()
