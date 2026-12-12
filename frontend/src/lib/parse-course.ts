import { isRecord, readBoolean, readNumber, readString } from "@/lib/json";
import type {
  CourseListResponse,
  CoursePathResponse,
  CourseSummary,
  PathLesson,
  PathSkill,
  PathUnit,
  SkillStatus,
} from "@/types/course";

const SKILL_STATUSES: readonly SkillStatus[] = ["completed", "available", "locked"];

/**
 * Narrow an unknown value to a skill unlock status.
 */
function isSkillStatus(value: unknown): value is SkillStatus {
  return typeof value === "string" && SKILL_STATUSES.includes(value as SkillStatus);
}

/**
 * Parse one course summary from an unknown JSON object.
 */
export function parseCourseSummary(payload: unknown): CourseSummary | null {
  if (!isRecord(payload)) {
    return null;
  }
  const id = readNumber(payload, "id");
  const code = readString(payload, "code");
  const title = readString(payload, "title");
  const description = readString(payload, "description");
  const sourceLanguage = readString(payload, "source_language");
  const targetLanguage = readString(payload, "target_language");
  const isActive = readBoolean(payload, "is_active");
  if (
    id === null ||
    code === null ||
    title === null ||
    description === null ||
    sourceLanguage === null ||
    targetLanguage === null ||
    isActive === null
  ) {
    return null;
  }
  return {
    id,
    code,
    title,
    description,
    source_language: sourceLanguage,
    target_language: targetLanguage,
    is_active: isActive,
  };
}

/**
 * Parse one ordered path lesson chip.
 */
function parsePathLesson(payload: unknown): PathLesson | null {
  if (!isRecord(payload)) {
    return null;
  }
  const id = readNumber(payload, "id");
  const title = readString(payload, "title");
  const orderIndex = readNumber(payload, "order_index");
  const xpReward = readNumber(payload, "xp_reward");
  const isCompleted = readBoolean(payload, "is_completed");
  if (
    id === null ||
    title === null ||
    orderIndex === null ||
    xpReward === null ||
    isCompleted === null
  ) {
    return null;
  }
  return { id, title, order_index: orderIndex, xp_reward: xpReward, is_completed: isCompleted };
}

/**
 * Parse one learning-path skill node.
 */
function parsePathSkill(payload: unknown): PathSkill | null {
  if (!isRecord(payload) || !Array.isArray(payload.lessons) || !isSkillStatus(payload.status)) {
    return null;
  }
  const id = readNumber(payload, "id");
  const code = readString(payload, "code");
  const title = readString(payload, "title");
  const description = readString(payload, "description");
  const iconKey = readString(payload, "icon_key");
  const orderIndex = readNumber(payload, "order_index");
  const crowns = readNumber(payload, "crowns");
  const completedLessons = readNumber(payload, "completed_lessons");
  const totalLessons = readNumber(payload, "total_lessons");
  const nextLessonId =
    payload.next_lesson_id === null ? null : readNumber(payload, "next_lesson_id");
  if (
    id === null ||
    code === null ||
    title === null ||
    description === null ||
    iconKey === null ||
    orderIndex === null ||
    crowns === null ||
    completedLessons === null ||
    totalLessons === null ||
    (payload.next_lesson_id !== null && nextLessonId === null)
  ) {
    return null;
  }
  const lessons: PathLesson[] = [];
  for (const lessonPayload of payload.lessons) {
    const lesson = parsePathLesson(lessonPayload);
    if (!lesson) {
      return null;
    }
    lessons.push(lesson);
  }
  return {
    id,
    code,
    title,
    description,
    icon_key: iconKey,
    order_index: orderIndex,
    status: payload.status,
    crowns,
    completed_lessons: completedLessons,
    total_lessons: totalLessons,
    next_lesson_id: nextLessonId,
    lessons,
  };
}

/**
 * Parse one themed unit and its skills.
 */
function parsePathUnit(payload: unknown): PathUnit | null {
  if (!isRecord(payload) || !Array.isArray(payload.skills)) {
    return null;
  }
  const id = readNumber(payload, "id");
  const code = readString(payload, "code");
  const title = readString(payload, "title");
  const description = readString(payload, "description");
  const themeColor = readString(payload, "theme_color");
  const orderIndex = readNumber(payload, "order_index");
  if (
    id === null ||
    code === null ||
    title === null ||
    description === null ||
    themeColor === null ||
    orderIndex === null
  ) {
    return null;
  }
  const skills: PathSkill[] = [];
  for (const skillPayload of payload.skills) {
    const skill = parsePathSkill(skillPayload);
    if (!skill) {
      return null;
    }
    skills.push(skill);
  }
  return {
    id,
    code,
    title,
    description,
    theme_color: themeColor,
    order_index: orderIndex,
    skills,
  };
}

/**
 * Parse `GET /api/v1/courses`.
 *
 * @throws Error when the payload does not match the Stage 3 course list contract.
 */
export function parseCourseList(payload: unknown): CourseListResponse {
  if (!isRecord(payload) || !Array.isArray(payload.courses)) {
    throw new Error("Course list returned an unexpected payload.");
  }
  const courses: CourseSummary[] = [];
  for (const coursePayload of payload.courses) {
    const course = parseCourseSummary(coursePayload);
    if (!course) {
      throw new Error("Course list returned an unexpected payload.");
    }
    courses.push(course);
  }
  return { courses };
}

/**
 * Parse `GET /api/v1/courses/{id}/path`.
 *
 * @throws Error when the payload does not match the Stage 3 path contract.
 */
export function parseCoursePath(payload: unknown): CoursePathResponse {
  if (!isRecord(payload) || !Array.isArray(payload.units)) {
    throw new Error("Learning path returned an unexpected payload.");
  }
  const course = parseCourseSummary(payload.course);
  if (!course) {
    throw new Error("Learning path returned an unexpected payload.");
  }
  const units: PathUnit[] = [];
  for (const unitPayload of payload.units) {
    const unit = parsePathUnit(unitPayload);
    if (!unit) {
      throw new Error("Learning path returned an unexpected payload.");
    }
    units.push(unit);
  }
  return { course, units };
}
