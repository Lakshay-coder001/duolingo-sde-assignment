import { apiGet, apiPatch, apiPost } from "@/lib/api-client";
import {
  API_PATH_HEARTS_PRACTICE,
  API_PATH_ME_GOAL,
  API_PATH_ME_RESET,
  API_PATH_ME_STATS,
} from "@/lib/constants";
import { isRecord } from "@/lib/json";
import { parseLearnerStats, parseLessonDetail } from "@/lib/parse-stats";
import type { LearnerStats, LessonDetailResponse } from "@/types/stats";

/**
 * Load authoritative learner stats from `GET /api/v1/me/stats`.
 */
export async function fetchLearnerStats(): Promise<LearnerStats> {
  return parseLearnerStats(await apiGet(API_PATH_ME_STATS));
}

/**
 * Restore one heart through `POST /api/v1/hearts/practice`.
 * The backend applies lazy regeneration first and rejects a full heart bar.
 */
export async function practiceHeart(): Promise<LearnerStats> {
  const payload = await apiPost(API_PATH_HEARTS_PRACTICE);
  if (isRecord(payload) && "stats" in payload) {
    return parseLearnerStats(payload.stats);
  }
  return parseLearnerStats(payload);
}

/**
 * Persist a daily XP goal through `PATCH /api/v1/me/goal`.
 * The backend validates the `10..100` range; the client never invents XP.
 */
export async function updateDailyGoal(dailyXpGoal: number): Promise<LearnerStats> {
  return parseLearnerStats(await apiPatch(API_PATH_ME_GOAL, { daily_xp_goal: dailyXpGoal }));
}

/**
 * Restore the default demo learner through `POST /api/v1/me/reset`.
 * The backend is the source of truth for the restored XP, hearts, and path unlocks.
 */
export async function resetDemoProgress(): Promise<LearnerStats> {
  return parseLearnerStats(await apiPost(API_PATH_ME_RESET));
}

/**
 * Load sanitized lesson metadata from `GET /api/v1/lessons/{id}`.
 * Locked skills still return `403` from the backend unlock check.
 */
export async function fetchLessonDetail(lessonId: number): Promise<LessonDetailResponse> {
  return parseLessonDetail(await apiGet(`/api/v1/lessons/${lessonId}`));
}
