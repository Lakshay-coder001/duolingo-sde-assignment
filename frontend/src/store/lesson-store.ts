import { create } from "zustand";

import { draftToAnswer, isDraftReady } from "@/lib/exercise-draft";
import type {
  AnswerResult,
  CompleteResult,
  ExerciseDraft,
  LessonPlayerState,
  SessionExercise,
  SessionResponse,
} from "@/types/session";

type LessonStoreState = {
  playerState: LessonPlayerState;
  sessionId: number | null;
  lessonTitle: string;
  skillTitle: string;
  exercises: SessionExercise[];
  currentExerciseIndex: number;
  hearts: number;
  maxHearts: number;
  draft: ExerciseDraft | null;
  requestId: string | null;
  answerResult: AnswerResult | null;
  completeResult: CompleteResult | null;
  errorMessage: string | null;
  networkError: boolean;
};

type LessonStoreActions = {
  /** Reset transient lesson UI before a new session load. */
  resetLesson: () => void;
  /** Hydrate the player from a backend session payload and mint a request id. */
  hydrateSession: (payload: SessionResponse) => void;
  /** Replace the current exercise draft without talking to the backend. */
  setDraft: (draft: ExerciseDraft | null) => void;
  /** Mark the current step as submitting while the answer request is in flight. */
  markSubmitting: () => void;
  /** Apply the authoritative answer result and live heart count. */
  applyAnswerResult: (result: AnswerResult) => void;
  /** Advance after Continue, or mark the session failed when hearts hit zero. */
  continueAfterFeedback: () => void;
  /** Store the Lesson Complete summary. */
  applyCompleteResult: (result: CompleteResult) => void;
  /** Surface a load/start failure. */
  setLoadError: (message: string) => void;
  /** Keep the draft and request id so a network retry can resubmit safely. */
  setNetworkError: (message: string) => void;
  /** Clear the retry banner after a successful resubmit. */
  clearNetworkError: () => void;
};

const INITIAL_STATE: LessonStoreState = {
  playerState: "loading",
  sessionId: null,
  lessonTitle: "",
  skillTitle: "",
  exercises: [],
  currentExerciseIndex: 0,
  hearts: 0,
  maxHearts: 5,
  draft: null,
  requestId: null,
  answerResult: null,
  completeResult: null,
  errorMessage: null,
  networkError: false,
};

/**
 * Create one UUID for the current exercise step. Retries reuse this value.
 */
export function createExerciseRequestId(): string {
  return crypto.randomUUID();
}

/**
 * Transient lesson player state. XP, hearts, and correctness stay backend-owned.
 */
export const useLessonStore = create<LessonStoreState & LessonStoreActions>((set, get) => ({
  ...INITIAL_STATE,
  resetLesson: () => {
    set({ ...INITIAL_STATE });
  },
  hydrateSession: (payload) => {
    const index = Math.min(payload.session.current_exercise_index, payload.exercises.length);
    const finishedAll = index >= payload.exercises.length;
    set({
      playerState:
        payload.session.status === "failed"
          ? "failed"
          : payload.session.status === "completed" || finishedAll
            ? "ready"
            : "ready",
      sessionId: payload.session.id,
      lessonTitle: payload.lesson_title,
      skillTitle: payload.skill_title,
      exercises: payload.exercises,
      currentExerciseIndex: index,
      hearts: payload.session.hearts,
      maxHearts: payload.session.max_hearts,
      draft: null,
      requestId: finishedAll ? null : createExerciseRequestId(),
      answerResult: null,
      completeResult: null,
      errorMessage: null,
      networkError: false,
    });
  },
  setDraft: (draft) => {
    set({ draft });
  },
  markSubmitting: () => {
    set({ playerState: "submitting", networkError: false });
  },
  applyAnswerResult: (result) => {
    // Keep the answered exercise on screen until CONTINUE so feedback matches Duolingo.
    set({
      playerState: result.is_correct ? "feedback_correct" : "feedback_incorrect",
      hearts: result.hearts_remaining,
      answerResult: result,
      networkError: false,
      errorMessage: null,
    });
  },
  continueAfterFeedback: () => {
    const state = get();
    if (state.answerResult?.session_status === "failed") {
      set({ playerState: "failed" });
      return;
    }
    const nextIndex = state.answerResult?.current_exercise_index ?? state.currentExerciseIndex + 1;
    if (nextIndex >= state.exercises.length) {
      set({ currentExerciseIndex: nextIndex, playerState: "submitting" });
      return;
    }
    set({
      playerState: "ready",
      currentExerciseIndex: nextIndex,
      draft: null,
      requestId: createExerciseRequestId(),
      answerResult: null,
    });
  },
  applyCompleteResult: (result) => {
    set({
      playerState: "completed",
      completeResult: result,
      hearts: result.stats.hearts,
    });
  },
  setLoadError: (message) => {
    set({ playerState: "error", errorMessage: message, networkError: false });
  },
  setNetworkError: (message) => {
    set({
      playerState: "ready",
      networkError: true,
      errorMessage: message,
    });
  },
  clearNetworkError: () => {
    set({ networkError: false, errorMessage: null });
  },
}));

/**
 * Whether CHECK can be pressed for the current draft.
 */
export function selectCanCheck(): boolean {
  const state = useLessonStore.getState();
  const exercise = state.exercises[state.currentExerciseIndex];
  if (!exercise || state.playerState !== "ready") {
    return false;
  }
  return isDraftReady(exercise, state.draft);
}

/**
 * Build the backend answer payload from the current draft.
 */
export function selectAnswerPayload(): Record<string, unknown> | null {
  const draft = useLessonStore.getState().draft;
  return draft ? draftToAnswer(draft) : null;
}
