"use client";

import { useState } from "react";

import { readChoiceItems, readJsonString } from "@/lib/exercise-draft";
import type { MatchPairsDraft, SessionExercise } from "@/types/session";

type MatchPairsExerciseProps = {
  exercise: SessionExercise;
  draft: MatchPairsDraft | null;
  disabled: boolean;
  onChange: (draft: MatchPairsDraft) => void;
};

const PAIR_TONES = [
  "border-duo-blue bg-duo-nav-active text-duo-blue",
  "border-duo-gold bg-[#fff4cc] text-duo-text",
  "border-duo-orange bg-[#ffe8cc] text-duo-text",
  "border-duo-green bg-duo-correct-bg text-duo-green-shadow",
  "border-[#ce82ff] bg-[#f3e4ff] text-[#7b3fb2]",
];

/**
 * Local match-pairs board. Pairs stay client-side until CHECK submits once.
 */
export function MatchPairsExercise({
  exercise,
  draft,
  disabled,
  onChange,
}: MatchPairsExerciseProps) {
  const hint = readJsonString(exercise.content_json, "instruction_hint");
  const leftItems = readChoiceItems(exercise.options_json, "left_items");
  const rightItems = readChoiceItems(exercise.options_json, "right_items");
  const pairs = draft?.pairs ?? {};
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);

  const pairedRightIds = new Set(Object.values(pairs));

  const selectLeft = (leftId: string) => {
    if (pairs[leftId]) {
      const next = { ...pairs };
      delete next[leftId];
      onChange({ type: "match_pairs", pairs: next });
      setSelectedLeft(null);
      return;
    }
    setSelectedLeft(leftId);
  };

  const selectRight = (rightId: string) => {
    const existingLeft = Object.entries(pairs).find(([, value]) => value === rightId)?.[0];
    if (existingLeft) {
      const next = { ...pairs };
      delete next[existingLeft];
      onChange({ type: "match_pairs", pairs: next });
      return;
    }
    if (!selectedLeft) {
      return;
    }
    onChange({ type: "match_pairs", pairs: { ...pairs, [selectedLeft]: rightId } });
    setSelectedLeft(null);
  };

  const toneForLeft = (leftId: string) => {
    const index = Object.keys(pairs).indexOf(leftId);
    return index >= 0 ? PAIR_TONES[index % PAIR_TONES.length] : null;
  };

  const toneForRight = (rightId: string) => {
    const leftId = Object.entries(pairs).find(([, value]) => value === rightId)?.[0];
    return leftId ? toneForLeft(leftId) : null;
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-duo-text sm:text-3xl">{exercise.prompt}</h1>
      {hint ? <p className="font-semibold text-duo-muted">{hint}</p> : null}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {leftItems.map((item) => {
            const pairedTone = toneForLeft(item.id);
            const selected = selectedLeft === item.id;
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => selectLeft(item.id)}
                className={`min-h-12 w-full rounded-2xl border-2 border-b-4 px-3 py-2 font-bold ${
                  pairedTone ??
                  (selected
                    ? "border-duo-blue bg-duo-nav-active text-duo-blue"
                    : "border-duo-border bg-duo-surface text-duo-text")
                }`}
              >
                {item.text}
              </button>
            );
          })}
        </div>
        <div className="space-y-2">
          {rightItems.map((item) => {
            const pairedTone = toneForRight(item.id);
            return (
              <button
                key={item.id}
                type="button"
                disabled={disabled}
                onClick={() => selectRight(item.id)}
                className={`min-h-12 w-full rounded-2xl border-2 border-b-4 px-3 py-2 font-bold ${
                  pairedTone ??
                  (pairedRightIds.has(item.id)
                    ? "border-duo-border bg-duo-locked text-duo-muted"
                    : "border-duo-border bg-duo-surface text-duo-text")
                }`}
              >
                {item.text}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
