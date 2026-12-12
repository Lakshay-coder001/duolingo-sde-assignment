import { isRecord, readNumber } from "@/lib/json";
import type { LearnerStats, LessonDetailResponse } from "@/types/stats";

/**
 * Parse `GET /api/v1/me/stats`.
 *
 * @throws Error when the payload does not match the Stage 3 stats contract.
 */
export function parseLearnerStats(payload: unknown): LearnerStats {
  if (!isRecord(payload)) {
    throw new Error("Learner stats returned an unexpected payload.");
  }
  const totalXp = readNumber(payload, "total_xp");
  const currentStreak = readNumber(payload, "current_streak");
  const longestStreak = readNumber(payload, "longest_streak");
  const hearts = readNumber(payload, "hearts");
  const maxHearts = readNumber(payload, "max_hearts");
  const gems = readNumber(payload, "gems");
  const dailyXpGoal = readNumber(payload, "daily_xp_goal");
  const todayXp = readNumber(payload, "today_xp");
  const nextHeartInSeconds =
    payload.next_heart_in_seconds === null ? null : readNumber(payload, "next_heart_in_seconds");
  if (
    totalXp === null ||
    currentStreak === null ||
    longestStreak === null ||
    hearts === null ||
    maxHearts === null ||
    gems === null ||
    dailyXpGoal === null ||
    todayXp === null ||
    (payload.next_heart_in_seconds !== null && nextHeartInSeconds === null)
  ) {
    throw new Error("Learner stats returned an unexpected payload.");
  }
  return {
    total_xp: totalXp,
    current_streak: currentStreak,
    longest_streak: longestStreak,
    hearts,
    max_hearts: maxHearts,
    next_heart_in_seconds: nextHeartInSeconds,
    gems,
    daily_xp_goal: dailyXpGoal,
    today_xp: todayXp,
  };
}

/**
 * Parse sanitized `GET /api/v1/lessons/{id}` without exposing answer keys.
 *
 * @throws Error when the payload does not match the sanitized lesson contract.
 */
export function parseLessonDetail(payload: unknown): LessonDetailResponse {
  if (!isRecord(payload) || !Array.isArray(payload.exercises)) {
    throw new Error("Lesson detail returned an unexpected payload.");
  }
  const id = readNumber(payload, "id");
  const code = typeof payload.code === "string" ? payload.code : null;
  const title = typeof payload.title === "string" ? payload.title : null;
  const orderIndex = readNumber(payload, "order_index");
  const xpReward = readNumber(payload, "xp_reward");
  const skillId = readNumber(payload, "skill_id");
  const skillTitle = typeof payload.skill_title === "string" ? payload.skill_title : null;
  if (
    id === null ||
    code === null ||
    title === null ||
    orderIndex === null ||
    xpReward === null ||
    skillId === null ||
    skillTitle === null
  ) {
    throw new Error("Lesson detail returned an unexpected payload.");
  }
  return {
    id,
    code,
    title,
    order_index: orderIndex,
    xp_reward: xpReward,
    skill_id: skillId,
    skill_title: skillTitle,
    exercises: [],
  };
}
