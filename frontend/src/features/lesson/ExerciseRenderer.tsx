"use client";

import { FillBlankExercise } from "@/features/lesson/exercises/FillBlankExercise";
import { MatchPairsExercise } from "@/features/lesson/exercises/MatchPairsExercise";
import { MultipleChoiceExercise } from "@/features/lesson/exercises/MultipleChoiceExercise";
import { TranslateExercise } from "@/features/lesson/exercises/TranslateExercise";
import { TypeAnswerExercise } from "@/features/lesson/exercises/TypeAnswerExercise";
import type { ExerciseDraft, SessionExercise } from "@/types/session";

type ExerciseRendererProps = {
  exercise: SessionExercise;
  draft: ExerciseDraft | null;
  disabled: boolean;
  onChange: (draft: ExerciseDraft) => void;
};

/**
 * Render the matching exercise component for the current session step.
 */
export function ExerciseRenderer({ exercise, draft, disabled, onChange }: ExerciseRendererProps) {
  if (exercise.exercise_type === "multiple_choice") {
    return (
      <MultipleChoiceExercise
        exercise={exercise}
        draft={draft?.type === "multiple_choice" ? draft : null}
        disabled={disabled}
        onChange={onChange}
      />
    );
  }
  if (exercise.exercise_type === "translate") {
    return (
      <TranslateExercise
        exercise={exercise}
        draft={draft?.type === "translate" ? draft : null}
        disabled={disabled}
        onChange={onChange}
      />
    );
  }
  if (exercise.exercise_type === "match_pairs") {
    return (
      <MatchPairsExercise
        exercise={exercise}
        draft={draft?.type === "match_pairs" ? draft : null}
        disabled={disabled}
        onChange={onChange}
      />
    );
  }
  if (exercise.exercise_type === "fill_blank") {
    return (
      <FillBlankExercise
        exercise={exercise}
        draft={draft?.type === "fill_blank" ? draft : null}
        disabled={disabled}
        onChange={onChange}
      />
    );
  }
  return (
    <TypeAnswerExercise
      exercise={exercise}
      draft={draft?.type === "type_answer" ? draft : null}
      disabled={disabled}
      onChange={onChange}
    />
  );
}
