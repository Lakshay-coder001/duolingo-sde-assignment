"""Idempotent seeding and default-learner initial progress."""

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
from seed.catalog import INITIAL_COMPLETED_SKILL_CODE, LEADERBOARD_LEARNERS, SKILLS
from seed.seed_data import seed_database
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session

COUNTED_TABLES = (
    "courses",
    "units",
    "skills",
    "lessons",
    "exercises",
    "users",
    "user_stats",
    "user_lesson_completions",
    "user_skill_progress",
    "daily_activities",
)


def _table_counts(session: Session) -> dict[str, int]:
    """Return row counts for tables the seeder writes."""
    return {
        table_name: session.execute(text(f"SELECT COUNT(*) FROM {table_name}")).scalar_one()
        for table_name in COUNTED_TABLES
    }


def test_seed_is_idempotent_and_creates_required_content(db_session: Session) -> None:
    """Running the seeder twice must not insert duplicate catalog or learner rows."""
    seed_database(db_session)
    first_counts = _table_counts(db_session)

    seed_database(db_session)
    second_counts = _table_counts(db_session)

    assert first_counts == second_counts
    assert first_counts["courses"] == 1
    assert first_counts["units"] == 3
    assert first_counts["skills"] >= 6
    assert first_counts["lessons"] >= 12
    assert first_counts["users"] == 1 + len(LEADERBOARD_LEARNERS)
    assert 8 <= len(LEADERBOARD_LEARNERS) <= 10

    lessons = list(db_session.scalars(select(Lesson)).all())
    assert lessons
    for lesson in lessons:
        exercise_count = db_session.scalar(
            select(func.count()).select_from(Exercise).where(Exercise.lesson_id == lesson.id)
        )
        assert exercise_count is not None
        assert exercise_count >= 1

    exercise_types = set(db_session.scalars(select(Exercise.exercise_type)).all())
    assert exercise_types == {
        "multiple_choice",
        "translate",
        "match_pairs",
        "fill_blank",
        "type_answer",
    }

    skills = list(db_session.scalars(select(Skill).order_by(Skill.id.asc())).all())
    assert skills[0].required_previous_skill_id is None
    for previous_skill, skill in zip(skills, skills[1:], strict=False):
        assert skill.required_previous_skill_id == previous_skill.id

    course = db_session.scalars(select(Course)).one()
    assert course.code == "spanish-basics"
    assert db_session.scalar(select(func.count()).select_from(Unit)) == 3
    assert len(SKILLS) >= 6


def test_default_learner_has_initial_progress(db_session: Session) -> None:
    """The default learner starts with Skill 1 complete and the specified stats."""
    seed_database(db_session)
    user = db_session.scalars(select(User).where(User.is_default.is_(True))).one()
    stats = db_session.scalars(select(UserStats).where(UserStats.user_id == user.id)).one()

    assert user.username == "demo_learner"
    assert stats.total_xp == 30
    assert stats.current_streak == 1
    assert stats.hearts == 5
    assert stats.gems == 500
    assert stats.last_activity_date is not None

    skill = db_session.scalars(
        select(Skill).where(Skill.code == INITIAL_COMPLETED_SKILL_CODE)
    ).one()
    progress = db_session.scalars(
        select(UserSkillProgress).where(
            UserSkillProgress.user_id == user.id,
            UserSkillProgress.skill_id == skill.id,
        )
    ).one()
    assert progress.is_completed is True
    assert progress.crowns == 1
    assert progress.completed_lessons == progress.total_lessons

    completions = list(
        db_session.scalars(
            select(UserLessonCompletion).where(UserLessonCompletion.user_id == user.id)
        ).all()
    )
    skill_lesson_ids = {
        lesson.id
        for lesson in db_session.scalars(select(Lesson).where(Lesson.skill_id == skill.id)).all()
    }
    assert {row.lesson_id for row in completions} == skill_lesson_ids

    activity = db_session.scalars(
        select(DailyActivity).where(DailyActivity.user_id == user.id)
    ).one()
    assert activity.xp_earned == 30
