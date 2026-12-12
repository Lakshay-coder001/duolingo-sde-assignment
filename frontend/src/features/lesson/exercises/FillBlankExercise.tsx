"use client";

import { readJsonString, readJsonStringArray } from "@/lib/exercise-draft";
import type { FillBlankDraft, SessionExercise } from "@/types/session";

type FillBlankExerciseProps = {
  exercise: SessionExercise;
  draft: FillBlankDraft | null;
  disabled: boolean;
  onChange: (draft: FillBlankDraft) => void;
};

/**
 * Fill-in-the-blank sentence with tappable word chips.
 */
export function FillBlankExercise({ exercise, draft, disabled, onChange }: FillBlankExerciseProps) {
  const before = readJsonString(exercise.content_json, "sentence_before");
  const after = readJsonString(exercise.content_json, "sentence_after");
  const hint = readJsonString(exercise.content_json, "translation_hint");
  const choices = exercise.options_json
    ? readJsonStringArray(exercise.options_json, "choices")
    : [];
  const selected = draft?.answer ?? "";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-duo-text sm:text-3xl">{exercise.prompt}</h1>
      {hint ? <p className="font-semibold text-duo-muted">{hint}</p> : null}
      <p className="text-xl font-bold text-duo-text">
        {before}
        <span className="mx-1 inline-flex min-w-20 justify-center border-b-4 border-duo-border px-2 text-duo-blue">
          {selected || "____"}
        </span>
        {after}
      </p>
      <div className="flex flex-wrap gap-2">
        {choices.map((choice) => {
          const isSelected = selected === choice;
          return (
            <button
              key={choice}
              type="button"
              disabled={disabled}
              onClick={() => onChange({ type: "fill_blank", answer: isSelected ? "" : choice })}
              className={`rounded-xl border-2 border-b-4 px-3 py-2 font-bold ${
                isSelected
                  ? "border-duo-blue bg-duo-nav-active text-duo-blue"
                  : "border-duo-border bg-duo-surface text-duo-text"
              }`}
            >
              {choice}
            </button>
          );
        })}
      </div>
    </div>
  );
}
