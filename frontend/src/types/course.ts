/** Unlock state returned by `GET /api/v1/courses/{id}/path`. */
export type SkillStatus = "completed" | "available" | "locked";

/** Public course listing row. */
export type CourseSummary = {
  id: number;
  code: string;
  title: string;
  description: string;
  source_language: string;
  target_language: string;
  is_active: boolean;
};

/** One ordered lesson chip on a skill node. */
export type PathLesson = {
  id: number;
  title: string;
  order_index: number;
  xp_reward: number;
  is_completed: boolean;
};

/** One path node with unlock state, crowns, and nested lessons. */
export type PathSkill = {
  id: number;
  code: string;
  title: string;
  description: string;
  icon_key: string;
  order_index: number;
  status: SkillStatus;
  crowns: number;
  completed_lessons: number;
  total_lessons: number;
  next_lesson_id: number | null;
  lessons: PathLesson[];
};

/** A themed unit banner plus its ordered skills. */
export type PathUnit = {
  id: number;
  code: string;
  title: string;
  description: string;
  theme_color: string;
  order_index: number;
  skills: PathSkill[];
};

/** Full learning-path payload for one course. */
export type CoursePathResponse = {
  course: CourseSummary;
  units: PathUnit[];
};

/** Wrapper for `GET /api/v1/courses`. */
export type CourseListResponse = {
  courses: CourseSummary[];
};
