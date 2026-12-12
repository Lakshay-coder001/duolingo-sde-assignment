import { isRecord, readBoolean, readNumber, readString } from "@/lib/json";
import { parseLearnerStats } from "@/lib/parse-stats";
import type {
  AnswerResult,
  CompleteResult,
  ExerciseType,
  SessionAttempt,
  SessionExercise,
  SessionResponse,
  SessionStatus,
  SkillProgressSummary,
} from "@/types/session";

const EXERCISE_TYPES: ExerciseType[] = [
  "multiple_choice",
  "translate",
  "match_pairs",
  "fill_blank",
  "type_answer",
];

const SESSION_STATUSES: SessionStatus[] = ["in_progress", "completed", "failed", "abandoned"];

/**
 * Narrow an unknown value to one of the five exercise types.
 */
function readExerciseType(value: unknown): ExerciseType | null {
  return typeof value === "string" && EXERCISE_TYPES.includes(value as ExerciseType)
    ? (value as ExerciseType)
    : null;
}

/**
 * Narrow an unknown value to a session status.
 */
function readSessionStatus(value: unknown): SessionStatus | null {
  return typeof value === "string" && SESSION_STATUSES.includes(value as SessionStatus)
    ? (value as SessionStatus)
    : null;
}

/**
 * Parse one sanitized exercise from a session payload.
 */
function parseExercise(payload: unknown): SessionExercise {
  if (!isRecord(payload)) {
    throw new Error("Session exercise payload was invalid.");
  }
  const exerciseType = readExerciseType(payload.exercise_type);
  const id = readNumber(payload, "id");
  const orderIndex = readNumber(payload, "order_index");
  const code = readString(payload, "code");
  const prompt = readString(payload, "prompt");
  const instruction = readString(payload, "instruction");
  if (
    id === null ||
    orderIndex === null ||
    !code ||
    !prompt ||
    !instruction ||
    !exerciseType ||
    !isRecord(payload.content_json)
  ) {
    throw new Error("Session exercise payload was invalid.");
  }
  const explanation = payload.explanation;
  const options = payload.options_json;
  return {
    id,
    code,
    exercise_type: exerciseType,
    prompt,
    instruction,
    explanation: typeof explanation === "string" ? explanation : null,
    options_json: options === null ? null : isRecord(options) ? options : null,
    content_json: payload.content_json,
    order_index: orderIndex,
  };
}

/**
 * Parse a recorded attempt without answer keys.
 */
function parseAttempt(payload: unknown): SessionAttempt {
  if (!isRecord(payload) || !isRecord(payload.submitted_answer_json)) {
    throw new Error("Session attempt payload was invalid.");
  }
  const exerciseId = readNumber(payload, "exercise_id");
  const requestId = readString(payload, "request_id");
  const isCorrect = readBoolean(payload, "is_correct");
  if (exerciseId === null || !requestId || isCorrect === null) {
    throw new Error("Session attempt payload was invalid.");
  }
  return {
    exercise_id: exerciseId,
    request_id: requestId,
    submitted_answer_json: payload.submitted_answer_json,
    is_correct: isCorrect,
  };
}

/**
 * Parse `POST /sessions` or `GET /sessions/{id}` into the player contract.
 */
export function parseSessionResponse(payload: unknown): SessionResponse {
  if (!isRecord(payload) || !isRecord(payload.session) || !Array.isArray(payload.exercises)) {
    throw new Error("Session payload was invalid.");
  }
  const session = payload.session;
  const status = readSessionStatus(session.status);
  const id = readNumber(session, "id");
  const lessonId = readNumber(session, "lesson_id");
  const currentExerciseIndex = readNumber(session, "current_exercise_index");
  const correctCount = readNumber(session, "correct_count");
  const mistakesCount = readNumber(session, "mistakes_count");
  const xpAwarded = readNumber(session, "xp_awarded");
  const hearts = readNumber(session, "hearts");
  const maxHearts = readNumber(session, "max_hearts");
  const lessonTitle = readString(payload, "lesson_title");
  const skillTitle = readString(payload, "skill_title");
  if (
    !status ||
    id === null ||
    lessonId === null ||
    currentExerciseIndex === null ||
    correctCount === null ||
    mistakesCount === null ||
    xpAwarded === null ||
    hearts === null ||
    maxHearts === null ||
    !lessonTitle ||
    !skillTitle
  ) {
    throw new Error("Session payload was invalid.");
  }
  const attempts = Array.isArray(payload.attempts) ? payload.attempts.map(parseAttempt) : [];
  return {
    session: {
      id,
      lesson_id: lessonId,
      status,
      current_exercise_index: currentExerciseIndex,
      correct_count: correctCount,
      mistakes_count: mistakesCount,
      xp_awarded: xpAwarded,
      hearts,
      max_hearts: maxHearts,
    },
    lesson_title: lessonTitle,
    skill_title: skillTitle,
    exercises: payload.exercises.map(parseExercise),
    attempts,
  };
}

/**
 * Parse an answer evaluation result.
 */
export function parseAnswerResult(payload: unknown): AnswerResult {
  if (!isRecord(payload)) {
    throw new Error("Answer payload was invalid.");
  }
  const isCorrect = readBoolean(payload, "is_correct");
  const display = readString(payload, "correct_answer_display");
  const heartsRemaining = readNumber(payload, "hearts_remaining");
  const maxHearts = readNumber(payload, "max_hearts");
  const status = readSessionStatus(payload.session_status);
  const currentExerciseIndex = readNumber(payload, "current_exercise_index");
  const correctCount = readNumber(payload, "correct_count");
  const mistakesCount = readNumber(payload, "mistakes_count");
  if (
    isCorrect === null ||
    display === null ||
    heartsRemaining === null ||
    maxHearts === null ||
    !status ||
    currentExerciseIndex === null ||
    correctCount === null ||
    mistakesCount === null
  ) {
    throw new Error("Answer payload was invalid.");
  }
  return {
    is_correct: isCorrect,
    correct_answer_display: display,
    explanation: typeof payload.explanation === "string" ? payload.explanation : null,
    hearts_remaining: heartsRemaining,
    max_hearts: maxHearts,
    session_status: status,
    current_exercise_index: currentExerciseIndex,
    correct_count: correctCount,
    mistakes_count: mistakesCount,
  };
}

/**
 * Parse skill progress returned by `/complete`.
 */
function parseSkillProgress(payload: unknown): SkillProgressSummary {
  if (!isRecord(payload)) {
    throw new Error("Skill progress payload was invalid.");
  }
  const skillId = readNumber(payload, "skill_id");
  const skillCode = readString(payload, "skill_code");
  const completedLessons = readNumber(payload, "completed_lessons");
  const totalLessons = readNumber(payload, "total_lessons");
  const crowns = readNumber(payload, "crowns");
  const isCompleted = readBoolean(payload, "is_completed");
  if (
    skillId === null ||
    !skillCode ||
    completedLessons === null ||
    totalLessons === null ||
    crowns === null ||
    isCompleted === null
  ) {
    throw new Error("Skill progress payload was invalid.");
  }
  return {
    skill_id: skillId,
    skill_code: skillCode,
    completed_lessons: completedLessons,
    total_lessons: totalLessons,
    crowns,
    is_completed: isCompleted,
  };
}

/**
 * Parse the Lesson Complete summary.
 */
export function parseCompleteResult(payload: unknown): CompleteResult {
  if (!isRecord(payload)) {
    throw new Error("Completion payload was invalid.");
  }
  const status = readSessionStatus(payload.session_status);
  const xpAwarded = readNumber(payload, "xp_awarded");
  const isReplay = readBoolean(payload, "is_replay");
  const accuracy = readNumber(payload, "accuracy_percent");
  if (!status || xpAwarded === null || isReplay === null || accuracy === null) {
    throw new Error("Completion payload was invalid.");
  }
  return {
    session_status: status,
    xp_awarded: xpAwarded,
    is_replay: isReplay,
    accuracy_percent: accuracy,
    stats: parseLearnerStats(payload.stats),
    skill_progress: parseSkillProgress(payload.skill_progress),
  };
}
