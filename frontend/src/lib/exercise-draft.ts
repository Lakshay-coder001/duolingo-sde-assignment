import type { ExerciseDraft, SessionExercise } from "@/types/session";

/**
 * Read a string field from exercise JSON without trusting extra keys.
 */
export function readJsonString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" ? value : "";
}

/**
 * Read a string array from exercise JSON.
 */
export function readJsonStringArray(record: Record<string, unknown>, key: string): string[] {
  const value = record[key];
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === "string");
}

/**
 * Read `{ id, text }` items used by multiple choice and match pairs.
 */
export function readChoiceItems(
  record: Record<string, unknown> | null,
  key: string,
): Array<{ id: string; text: string }> {
  if (!record) {
    return [];
  }
  const value = record[key];
  if (!Array.isArray(value)) {
    return [];
  }
  return value.flatMap((item) => {
    if (typeof item !== "object" || item === null) {
      return [];
    }
    const choice = item as Record<string, unknown>;
    if (typeof choice.id !== "string" || typeof choice.text !== "string") {
      return [];
    }
    return [{ id: choice.id, text: choice.text }];
  });
}

/**
 * Convert a local draft into the backend `answer` payload for the current type.
 */
export function draftToAnswer(draft: ExerciseDraft): Record<string, unknown> {
  switch (draft.type) {
    case "multiple_choice":
      return { choice_id: draft.choiceId };
    case "translate":
      return { tokens: draft.tokens };
    case "match_pairs":
      return { pairs: draft.pairs };
    case "fill_blank":
      return { answer: draft.answer };
    case "type_answer":
      return { text: draft.text };
  }
}

/**
 * Check is enabled only when the current exercise has a complete local answer.
 */
export function isDraftReady(exercise: SessionExercise, draft: ExerciseDraft | null): boolean {
  if (!draft || draft.type !== exercise.exercise_type) {
    return false;
  }
  if (draft.type === "multiple_choice") {
    return draft.choiceId.length > 0;
  }
  if (draft.type === "translate") {
    return draft.tokens.length > 0;
  }
  if (draft.type === "match_pairs") {
    const leftItems = readChoiceItems(exercise.options_json, "left_items");
    return leftItems.length > 0 && leftItems.every((item) => Boolean(draft.pairs[item.id]));
  }
  if (draft.type === "fill_blank") {
    return draft.answer.trim().length > 0;
  }
  return draft.text.trim().length > 0;
}
