/** Authoritative learner stats after lazy heart regeneration. */
export type LearnerStats = {
  total_xp: number;
  current_streak: number;
  longest_streak: number;
  hearts: number;
  max_hearts: number;
  next_heart_in_seconds: number | null;
  gems: number;
  daily_xp_goal: number;
  today_xp: number;
};

/** Sanitized lesson detail used by the Stage 4 lesson placeholder. */
export type LessonDetailResponse = {
  id: number;
  code: string;
  title: string;
  order_index: number;
  xp_reward: number;
  skill_id: number;
  skill_title: string;
  exercises: Array<{
    id: number;
    code: string;
    exercise_type: string;
    prompt: string;
    instruction: string;
    explanation: string | null;
    options_json: Record<string, unknown> | null;
    content_json: Record<string, unknown>;
    order_index: number;
  }>;
};

/** API error envelope used by FastAPI 4xx/5xx responses. */
export type ApiErrorBody = {
  detail: string;
  code: string;
};
