"use client";

import { Check, X } from "lucide-react";

import { TactileButton } from "@/components/ui/TactileButton";
import { CHECK_LABEL, CONTINUE_LABEL, CORRECT_FEEDBACK_PHRASES } from "@/lib/constants";
import type { AnswerResult, LessonPlayerState } from "@/types/session";

type LessonFeedbackBarProps = {
  playerState: LessonPlayerState;
  canCheck: boolean;
  answerResult: AnswerResult | null;
  onCheck: () => void;
  onContinue: () => void;
};

/**
 * Sticky Duolingo footer: CHECK while answering, then green/red CONTINUE feedback.
 */
export function LessonFeedbackBar({
  playerState,
  canCheck,
  answerResult,
  onCheck,
  onContinue,
}: LessonFeedbackBarProps) {
  const showFeedback = playerState === "feedback_correct" || playerState === "feedback_incorrect";
  const isCorrect = playerState === "feedback_correct";

  if (showFeedback && answerResult) {
    return (
      <footer
        className={`sticky bottom-0 border-t-2 px-4 py-4 ${
          isCorrect ? "border-[#b8f28b] bg-duo-correct-bg" : "border-[#ffb3b5] bg-duo-incorrect-bg"
        }`}
      >
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span
              className={`mt-0.5 flex h-8 w-8 items-center justify-center rounded-full ${
                isCorrect ? "bg-duo-green text-white" : "bg-duo-red text-white"
              }`}
            >
              {isCorrect ? <Check className="h-5 w-5" /> : <X className="h-5 w-5" />}
            </span>
            <div>
              <p
                className={`text-lg font-extrabold ${isCorrect ? "text-duo-green-shadow" : "text-duo-red"}`}
              >
                {isCorrect ? CORRECT_FEEDBACK_PHRASES[0] : "Correct solution:"}
              </p>
              {!isCorrect ? (
                <p className="font-bold text-duo-red">{answerResult.correct_answer_display}</p>
              ) : null}
              {answerResult.explanation ? (
                <p className="mt-1 text-sm font-semibold text-duo-text">
                  {answerResult.explanation}
                </p>
              ) : null}
            </div>
          </div>
          <TactileButton
            tone={isCorrect ? "green" : "red"}
            className="w-full sm:w-40"
            onClick={onContinue}
          >
            {CONTINUE_LABEL}
          </TactileButton>
        </div>
      </footer>
    );
  }

  return (
    <footer className="sticky bottom-0 border-t-2 border-duo-border bg-duo-surface px-4 py-4">
      <div className="mx-auto flex w-full max-w-3xl justify-end">
        <TactileButton
          tone={canCheck ? "green" : "gray"}
          className="w-full sm:w-40"
          disabled={!canCheck || playerState === "submitting"}
          onClick={onCheck}
        >
          {playerState === "submitting" ? "CHECKING…" : CHECK_LABEL}
        </TactileButton>
      </div>
    </footer>
  );
}
