"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { ErrorRetry } from "@/components/ui/ErrorRetry";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { ToastStack } from "@/components/ui/ToastStack";
import { ExerciseErrorBoundary } from "@/features/lesson/ExerciseErrorBoundary";
import { ExerciseRenderer } from "@/features/lesson/ExerciseRenderer";
import { LessonCompleteModal } from "@/features/lesson/LessonCompleteModal";
import { LessonFeedbackBar } from "@/features/lesson/LessonFeedbackBar";
import { LessonTopBar } from "@/features/lesson/LessonTopBar";
import { NetworkRetryBanner } from "@/features/lesson/NetworkRetryBanner";
import { OutOfHeartsModal } from "@/features/lesson/OutOfHeartsModal";
import { QuitConfirmModal } from "@/features/lesson/QuitConfirmModal";
import { ApiClientError } from "@/lib/api-error";
import {
  CHOICE_SHORTCUT_LIMIT,
  HEART_RESTORED_TOAST,
  LOCKED_SKILL_EXPLANATION,
} from "@/lib/constants";
import { draftToAnswer, isDraftReady, readChoiceItems } from "@/lib/exercise-draft";
import {
  abandonLessonSession,
  completeLessonSession,
  startLessonSession,
  submitSessionAnswer,
} from "@/lib/session-api";
import { practiceHeart } from "@/lib/stats-api";
import { useLessonStore } from "@/store/lesson-store";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";

type LessonPlayerProps = {
  lessonId: number;
};

/**
 * Lesson engine: start/resume a session, render exercises, and persist
 * answers through the backend. The client never decides correctness or XP.
 */
export function LessonPlayer({ lessonId }: LessonPlayerProps) {
  const router = useRouter();
  const pushToast = useToastStore((state) => state.pushToast);
  const bumpLearnerRevision = useUiStore((state) => state.bumpLearnerRevision);
  const playerState = useLessonStore((state) => state.playerState);
  const sessionId = useLessonStore((state) => state.sessionId);
  const exercises = useLessonStore((state) => state.exercises);
  const currentExerciseIndex = useLessonStore((state) => state.currentExerciseIndex);
  const hearts = useLessonStore((state) => state.hearts);
  const draft = useLessonStore((state) => state.draft);
  const requestId = useLessonStore((state) => state.requestId);
  const answerResult = useLessonStore((state) => state.answerResult);
  const completeResult = useLessonStore((state) => state.completeResult);
  const errorMessage = useLessonStore((state) => state.errorMessage);
  const networkError = useLessonStore((state) => state.networkError);
  const skillTitle = useLessonStore((state) => state.skillTitle);
  const resetLesson = useLessonStore((state) => state.resetLesson);
  const hydrateSession = useLessonStore((state) => state.hydrateSession);
  const setDraft = useLessonStore((state) => state.setDraft);
  const markSubmitting = useLessonStore((state) => state.markSubmitting);
  const applyAnswerResult = useLessonStore((state) => state.applyAnswerResult);
  const continueAfterFeedback = useLessonStore((state) => state.continueAfterFeedback);
  const applyCompleteResult = useLessonStore((state) => state.applyCompleteResult);
  const setLoadError = useLessonStore((state) => state.setLoadError);
  const setNetworkError = useLessonStore((state) => state.setNetworkError);

  const [quitOpen, setQuitOpen] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isPracticing, setIsPracticing] = useState(false);
  const [locked, setLocked] = useState(false);
  const [noHearts, setNoHearts] = useState(false);
  const [bootstrapped, setBootstrapped] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);

  const currentExercise =
    currentExerciseIndex < exercises.length ? exercises[currentExerciseIndex] : null;
  const canCheck = Boolean(currentExercise && isDraftReady(currentExercise, draft));
  const answeredCount = answerResult?.current_exercise_index ?? currentExerciseIndex;
  const progressRatio = exercises.length === 0 ? 0 : Math.min(1, answeredCount / exercises.length);

  const finishLesson = useCallback(async () => {
    if (sessionId === null) {
      return;
    }
    markSubmitting();
    try {
      const result = await completeLessonSession(sessionId);
      applyCompleteResult(result);
      bumpLearnerRevision();
    } catch (error: unknown) {
      setNetworkError(error instanceof Error ? error.message : "Could not complete the lesson.");
    }
  }, [applyCompleteResult, bumpLearnerRevision, markSubmitting, sessionId, setNetworkError]);

  useEffect(() => {
    let cancelled = false;

    const openSession = async () => {
      try {
        const payload = await startLessonSession(lessonId);
        if (cancelled) {
          return;
        }
        setLocked(false);
        setNoHearts(false);
        hydrateSession(payload);
        if (payload.session.status === "failed") {
          setBootstrapped(true);
          return;
        }
        if (payload.session.current_exercise_index >= payload.exercises.length) {
          markSubmitting();
          const result = await completeLessonSession(payload.session.id);
          if (!cancelled) {
            applyCompleteResult(result);
            bumpLearnerRevision();
          }
        }
        if (!cancelled) {
          setBootstrapped(true);
        }
      } catch (error: unknown) {
        if (cancelled) {
          return;
        }
        if (error instanceof ApiClientError && error.status === 403) {
          setLocked(true);
          setLoadError(LOCKED_SKILL_EXPLANATION);
        } else if (error instanceof ApiClientError && error.status === 409) {
          setNoHearts(true);
          setLoadError(error.message);
        } else {
          setLoadError(error instanceof Error ? error.message : "Unable to start this lesson.");
        }
        setBootstrapped(true);
      }
    };

    void openSession();
    return () => {
      cancelled = true;
    };
  }, [
    applyCompleteResult,
    bumpLearnerRevision,
    hydrateSession,
    lessonId,
    markSubmitting,
    reloadToken,
    setLoadError,
  ]);

  const retrySession = useCallback(() => {
    resetLesson();
    setLocked(false);
    setNoHearts(false);
    setBootstrapped(false);
    setReloadToken((current) => current + 1);
  }, [resetLesson]);

  const submitCurrentAnswer = useCallback(async () => {
    if (!currentExercise || sessionId === null || !requestId || !draft) {
      return;
    }
    markSubmitting();
    try {
      const result = await submitSessionAnswer(
        sessionId,
        currentExercise.id,
        requestId,
        draftToAnswer(draft),
      );
      applyAnswerResult(result);
    } catch (error: unknown) {
      setNetworkError(
        error instanceof Error ? error.message : "Network error. Retry with the same answer.",
      );
    }
  }, [
    applyAnswerResult,
    currentExercise,
    draft,
    markSubmitting,
    requestId,
    sessionId,
    setNetworkError,
  ]);

  const handleContinue = useCallback(async () => {
    const failed = answerResult?.session_status === "failed";
    continueAfterFeedback();
    if (failed) {
      return;
    }
    const nextIndex = useLessonStore.getState().currentExerciseIndex;
    if (nextIndex >= exercises.length) {
      await finishLesson();
    }
  }, [answerResult, continueAfterFeedback, exercises.length, finishLesson]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (quitOpen) {
        return;
      }
      if (playerState === "feedback_correct" || playerState === "feedback_incorrect") {
        if (event.key === "Enter") {
          event.preventDefault();
          void handleContinue();
        }
        return;
      }
      if (playerState !== "ready" || !currentExercise) {
        return;
      }
      if (event.key === "Enter" && canCheck) {
        event.preventDefault();
        void submitCurrentAnswer();
        return;
      }
      if (currentExercise.exercise_type === "multiple_choice") {
        const shortcut = Number(event.key);
        if (shortcut >= 1 && shortcut <= CHOICE_SHORTCUT_LIMIT) {
          const choices = readChoiceItems(currentExercise.options_json, "choices");
          const choice = choices[shortcut - 1];
          if (choice) {
            setDraft({ type: "multiple_choice", choiceId: choice.id });
          }
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    canCheck,
    currentExercise,
    handleContinue,
    playerState,
    quitOpen,
    setDraft,
    submitCurrentAnswer,
  ]);

  const endSession = async () => {
    if (sessionId === null) {
      bumpLearnerRevision();
      router.push("/learn");
      return;
    }
    setIsLeaving(true);
    try {
      await abandonLessonSession(sessionId);
      bumpLearnerRevision();
      router.push("/learn");
    } catch (error: unknown) {
      pushToast(error instanceof Error ? error.message : "Could not end the session.", "error");
      setIsLeaving(false);
    }
  };

  /**
   * Restore one heart after a failed session, then immediately start a fresh
   * lesson so the out-of-hearts modal closes and the learner can continue.
   */
  const practiceFromFailure = async () => {
    setIsPracticing(true);
    try {
      await practiceHeart();
      bumpLearnerRevision();
      pushToast(HEART_RESTORED_TOAST, "success");
      retrySession();
    } catch (error: unknown) {
      pushToast(error instanceof Error ? error.message : "Could not restore a heart.", "error");
    } finally {
      setIsPracticing(false);
    }
  };

  if (!Number.isInteger(lessonId) || lessonId <= 0) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-2xl font-extrabold">Lesson unavailable</h1>
        <Link href="/learn" className="mt-4 inline-block font-extrabold text-duo-blue">
          Back to path
        </Link>
      </main>
    );
  }

  if (locked) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-2xl font-extrabold">Skill locked</h1>
        <p className="mt-2 font-semibold text-duo-muted">{LOCKED_SKILL_EXPLANATION}</p>
        <Link href="/learn" className="mt-4 inline-block font-extrabold text-duo-blue">
          Back to path
        </Link>
      </main>
    );
  }

  if (!bootstrapped || playerState === "loading") {
    return (
      <main className="mx-auto max-w-3xl space-y-4 px-4 py-10">
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-10 w-2/3" />
        <SkeletonBlock className="h-40" />
      </main>
    );
  }

  if (playerState === "error" && !noHearts) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10">
        <ErrorRetry
          title="Could not open this lesson"
          message={errorMessage ?? "Unable to start this lesson."}
          onRetry={retrySession}
        />
      </main>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-duo-page">
      <LessonTopBar
        progressRatio={progressRatio}
        hearts={hearts}
        onQuit={() => setQuitOpen(true)}
      />
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-28">
        <p className="text-sm font-extrabold uppercase tracking-wide text-duo-muted">
          {skillTitle}
        </p>
        <p className="mt-4 text-lg font-extrabold text-duo-text">
          {currentExercise?.instruction ?? "Lesson"}
        </p>
        {networkError && errorMessage ? (
          <div className="mt-4">
            <NetworkRetryBanner
              message={errorMessage}
              onRetry={() => {
                if (currentExerciseIndex >= exercises.length) {
                  void finishLesson();
                  return;
                }
                void submitCurrentAnswer();
              }}
            />
          </div>
        ) : null}
        <div className="mt-6 flex-1">
          {currentExercise ? (
            <ExerciseErrorBoundary>
              <ExerciseRenderer
                exercise={currentExercise}
                draft={draft}
                disabled={playerState !== "ready"}
                onChange={setDraft}
              />
            </ExerciseErrorBoundary>
          ) : null}
        </div>
      </main>
      {playerState !== "completed" && playerState !== "failed" && !noHearts ? (
        <LessonFeedbackBar
          playerState={playerState}
          canCheck={canCheck}
          answerResult={answerResult}
          onCheck={() => {
            void submitCurrentAnswer();
          }}
          onContinue={() => {
            void handleContinue();
          }}
        />
      ) : null}
      <QuitConfirmModal
        isOpen={quitOpen}
        isLeaving={isLeaving}
        onKeepLearning={() => setQuitOpen(false)}
        onEndSession={() => {
          void endSession();
        }}
      />
      <LessonCompleteModal
        result={playerState === "completed" ? completeResult : null}
        onContinue={() => router.push("/learn")}
      />
      <OutOfHeartsModal
        isOpen={playerState === "failed" || noHearts}
        isPracticing={isPracticing}
        onPractice={() => {
          void practiceFromFailure();
        }}
        onBackToPath={() => router.push("/learn")}
      />
      <ToastStack />
    </div>
  );
}
