"use client";

import { CHOICE_SHORTCUT_LIMIT } from "@/lib/constants";
import { readChoiceItems, readJsonString } from "@/lib/exercise-draft";
import type { MultipleChoiceDraft, SessionExercise } from "@/types/session";

type MultipleChoiceExerciseProps = {
  exercise: SessionExercise;
  draft: MultipleChoiceDraft | null;
  disabled: boolean;
  onChange: (draft: MultipleChoiceDraft) => void;
};

/**
 * Multiple-choice cards with Duolingo-style number shortcut badges.
 */
export function MultipleChoiceExercise({
  exercise,
  draft,
  disabled,
  onChange,
}: MultipleChoiceExerciseProps) {
  const question = readJsonString(exercise.content_json, "question_text") || exercise.prompt;
  const choices = readChoiceItems(exercise.options_json, "choices");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-duo-text sm:text-3xl">{question}</h1>
      <div className="grid gap-3">
        {choices.map((choice, index) => {
          const selected = draft?.choiceId === choice.id;
          const shortcut = index < CHOICE_SHORTCUT_LIMIT ? String(index + 1) : null;
          return (
            <button
              key={choice.id}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              onClick={() => onChange({ type: "multiple_choice", choiceId: choice.id })}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 border-b-4 px-4 text-left font-bold transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue active:translate-y-0.5 active:border-b-2 disabled:cursor-not-allowed ${
                selected
                  ? "border-duo-blue bg-duo-nav-active text-duo-blue"
                  : "border-duo-border bg-duo-surface text-duo-text hover:bg-duo-hover"
              }`}
            >
              {shortcut ? (
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-current text-xs font-extrabold">
                  {shortcut}
                </span>
              ) : null}
              <span>{choice.text}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
