import { apiGet, apiPost } from "@/lib/api-client";
import { API_PATH_SESSIONS } from "@/lib/constants";
import { parseAnswerResult, parseCompleteResult, parseSessionResponse } from "@/lib/parse-session";
import type { AnswerResult, CompleteResult, SessionResponse } from "@/types/session";

/**
 * Start or resume a lesson session. The backend remains authoritative for unlock,
 * hearts, and sanitized exercise content.
 */
const inFlightSessionStarts = new Map<number, Promise<SessionResponse>>();

/**
 * Start or resume a lesson once per in-flight lesson id.
 * React Strict Mode remounts reuse the same POST so `/sessions` is not raced.
 *
 * @param lessonId Lesson primary key.
 * @returns Session payload without answer keys.
 */
export async function startLessonSession(lessonId: number): Promise<SessionResponse> {
  const existing = inFlightSessionStarts.get(lessonId);
  if (existing) {
    return existing;
  }
  const pending = requestLessonSession(lessonId).finally(() => {
    if (inFlightSessionStarts.get(lessonId) === pending) {
      inFlightSessionStarts.delete(lessonId);
    }
  });
  inFlightSessionStarts.set(lessonId, pending);
  return pending;
}

/**
 * POST `/api/v1/sessions` and parse the sanitized session payload.
 *
 * @param lessonId Lesson primary key.
 * @returns Session payload without answer keys.
 */
async function requestLessonSession(lessonId: number): Promise<SessionResponse> {
  return parseSessionResponse(
    await apiPost(API_PATH_SESSIONS, {
      lesson_id: lessonId,
    }),
  );
}

/**
 * Reload an owned session after a refresh so the player can resume.
 */
export async function fetchLessonSession(sessionId: number): Promise<SessionResponse> {
  return parseSessionResponse(await apiGet(`${API_PATH_SESSIONS}/${sessionId}`));
}

/**
 * Submit one exercise answer. Callers must reuse the same `requestId` on retry.
 */
export async function submitSessionAnswer(
  sessionId: number,
  exerciseId: number,
  requestId: string,
  answer: Record<string, unknown>,
): Promise<AnswerResult> {
  return parseAnswerResult(
    await apiPost(`${API_PATH_SESSIONS}/${sessionId}/answers`, {
      exercise_id: exerciseId,
      request_id: requestId,
      answer,
    }),
  );
}

/**
 * Complete a session after the last exercise has been acknowledged.
 */
export async function completeLessonSession(sessionId: number): Promise<CompleteResult> {
  return parseCompleteResult(await apiPost(`${API_PATH_SESSIONS}/${sessionId}/complete`));
}

/**
 * Abandon an in-progress session from the quit confirmation modal.
 */
export async function abandonLessonSession(sessionId: number): Promise<void> {
  await apiPost(`${API_PATH_SESSIONS}/${sessionId}/abandon`);
}
