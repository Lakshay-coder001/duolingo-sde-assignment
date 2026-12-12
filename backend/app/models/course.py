"""Course content hierarchy: course, unit, skill, lesson, and exercise."""

from typing import TYPE_CHECKING, Any

from sqlalchemy import (
    JSON,
    Boolean,
    CheckConstraint,
    ForeignKey,
    Integer,
    String,
    UniqueConstraint,
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base

if TYPE_CHECKING:
    from app.models.progress import UserLessonCompletion, UserSkillProgress
    from app.models.session import ExerciseAttempt, LessonSession

DEFAULT_LESSON_XP_REWARD = 10
EXERCISE_TYPES = (
    "multiple_choice",
    "translate",
    "match_pairs",
    "fill_blank",
    "type_answer",
)


class Course(Base):
    """A seeded language course. Stage 3 seeds exactly one active course."""

    __tablename__ = "courses"
    __table_args__ = (UniqueConstraint("code", name="uq_courses_code"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    code: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(128), nullable=False)
    description: Mapped[str] = mapped_column(String(512), nullable=False)
    source_language: Mapped[str] = mapped_column(String(64), nullable=False)
    target_language: Mapped[str] = mapped_column(String(64), nullable=False)
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    units: Mapped[list["Unit"]] = relationship(
        back_populates="course",
        cascade="all, delete-orphan",
        order_by="Unit.order_index",
    )


class Unit(Base):
    """A themed group of skills inside a course."""

    __tablename__ = "units"
    __table_args__ = (UniqueConstraint("code", name="uq_units_code"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    course_id: Mapped[int] = mapped_column(
        ForeignKey("courses.id", name="fk_units_course_id_courses", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    code: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(128), nullable=False)
    description: Mapped[str] = mapped_column(String(512), nullable=False)
    theme_color: Mapped[str] = mapped_column(String(16), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)

    course: Mapped[Course] = relationship(back_populates="units")
    skills: Mapped[list["Skill"]] = relationship(
        back_populates="unit",
        cascade="all, delete-orphan",
        order_by="Skill.order_index",
    )


class Skill(Base):
    """A path node. Later skills stay locked until the previous skill is completed."""

    __tablename__ = "skills"
    __table_args__ = (UniqueConstraint("code", name="uq_skills_code"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    unit_id: Mapped[int] = mapped_column(
        ForeignKey("units.id", name="fk_skills_unit_id_units", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    code: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(128), nullable=False)
    description: Mapped[str] = mapped_column(String(512), nullable=False)
    icon_key: Mapped[str] = mapped_column(String(64), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    required_previous_skill_id: Mapped[int | None] = mapped_column(
        ForeignKey(
            "skills.id",
            name="fk_skills_required_previous_skill_id_skills",
            ondelete="SET NULL",
        ),
        nullable=True,
    )

    unit: Mapped[Unit] = relationship(back_populates="skills")
    required_previous_skill: Mapped["Skill | None"] = relationship(
        remote_side="Skill.id",
        foreign_keys=[required_previous_skill_id],
    )
    lessons: Mapped[list["Lesson"]] = relationship(
        back_populates="skill",
        cascade="all, delete-orphan",
        order_by="Lesson.order_index",
    )
    progress_rows: Mapped[list["UserSkillProgress"]] = relationship(back_populates="skill")


class Lesson(Base):
    """An ordered lesson belonging to one skill."""

    __tablename__ = "lessons"
    __table_args__ = (UniqueConstraint("code", name="uq_lessons_code"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    skill_id: Mapped[int] = mapped_column(
        ForeignKey("skills.id", name="fk_lessons_skill_id_skills", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    code: Mapped[str] = mapped_column(String(64), nullable=False)
    title: Mapped[str] = mapped_column(String(128), nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)
    xp_reward: Mapped[int] = mapped_column(
        Integer, nullable=False, default=DEFAULT_LESSON_XP_REWARD
    )
    is_active: Mapped[bool] = mapped_column(Boolean, nullable=False, default=True)

    skill: Mapped[Skill] = relationship(back_populates="lessons")
    exercises: Mapped[list["Exercise"]] = relationship(
        back_populates="lesson",
        cascade="all, delete-orphan",
        order_by="Exercise.order_index",
    )
    sessions: Mapped[list["LessonSession"]] = relationship(back_populates="lesson")
    completions: Mapped[list["UserLessonCompletion"]] = relationship(back_populates="lesson")


class Exercise(Base):
    """One exercise prompt. `correct_answer_json` stays server-side after Stage 3."""

    __tablename__ = "exercises"
    __table_args__ = (
        UniqueConstraint("code", name="uq_exercises_code"),
        CheckConstraint(
            "exercise_type IN ("
            "'multiple_choice', 'translate', 'match_pairs', "
            "'fill_blank', 'type_answer')",
            name="ck_exercises_exercise_type",
        ),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    lesson_id: Mapped[int] = mapped_column(
        ForeignKey("lessons.id", name="fk_exercises_lesson_id_lessons", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    code: Mapped[str] = mapped_column(String(64), nullable=False)
    exercise_type: Mapped[str] = mapped_column(String(32), nullable=False)
    prompt: Mapped[str] = mapped_column(String(512), nullable=False)
    instruction: Mapped[str] = mapped_column(String(256), nullable=False)
    explanation: Mapped[str | None] = mapped_column(String(512), nullable=True)
    correct_answer_json: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    options_json: Mapped[dict[str, Any] | None] = mapped_column(JSON, nullable=True)
    content_json: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    order_index: Mapped[int] = mapped_column(Integer, nullable=False)

    lesson: Mapped[Lesson] = relationship(back_populates="exercises")
    attempts: Mapped[list["ExerciseAttempt"]] = relationship(back_populates="exercise")
