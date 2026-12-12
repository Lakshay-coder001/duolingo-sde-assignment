"use client";

import { readJsonString } from "@/lib/exercise-draft";
import type { SessionExercise, TypeAnswerDraft } from "@/types/session";

type TypeAnswerExerciseProps = {
  exercise: SessionExercise;
  draft: TypeAnswerDraft | null;
  disabled: boolean;
  onChange: (draft: TypeAnswerDraft) => void;
};

/**
 * Free-text translation field for `type_answer`.
 */
export function TypeAnswerExercise({
  exercise,
  draft,
  disabled,
  onChange,
}: TypeAnswerExerciseProps) {
  const source = readJsonString(exercise.content_json, "source_sentence") || exercise.prompt;
  const placeholder = readJsonString(exercise.content_json, "placeholder") || "Type your answer";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-duo-text sm:text-3xl">{source}</h1>
      <label className="block">
        <span className="sr-only">{placeholder}</span>
        <textarea
          value={draft?.text ?? ""}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(event) => onChange({ type: "type_answer", text: event.target.value })}
          className="min-h-32 w-full rounded-2xl border-2 border-duo-border bg-duo-input px-4 py-3 text-lg font-bold text-duo-text outline-none focus-visible:border-duo-blue"
        />
      </label>
    </div>
  );
}
