"use client";

import { useCallback, useRef, useState } from "react";

import { TactileButton } from "@/components/ui/TactileButton";
import { useDismissable } from "@/hooks/use-dismissable";
import { DAILY_GOAL_UPDATED_TOAST, DAILY_XP_GOAL_MAX, DAILY_XP_GOAL_MIN } from "@/lib/constants";
import { updateDailyGoal } from "@/lib/stats-api";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import type { LearnerStats } from "@/types/stats";

type DailyGoalEditorProps = {
  stats: LearnerStats;
  onUpdated?: (stats: LearnerStats) => void;
};

/**
 * Daily XP Goal card body with an inline editor wired to `PATCH /api/v1/me/goal`.
 * Progress stays backend-authoritative; this control only submits the requested goal.
 */
export function DailyGoalEditor({ stats, onUpdated }: DailyGoalEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [draftGoal, setDraftGoal] = useState(String(stats.daily_xp_goal));
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pushToast = useToastStore((state) => state.pushToast);
  const bumpLearnerRevision = useUiStore((state) => state.bumpLearnerRevision);
  const ratio = stats.daily_xp_goal > 0 ? Math.min(1, stats.today_xp / stats.daily_xp_goal) : 0;

  const closeEditor = useCallback(() => {
    setIsOpen(false);
    setErrorMessage(null);
    setDraftGoal(String(stats.daily_xp_goal));
  }, [stats.daily_xp_goal]);

  useDismissable(containerRef, isOpen, closeEditor);

  const parsedGoal = Number(draftGoal);
  const isValidGoal =
    Number.isInteger(parsedGoal) &&
    parsedGoal >= DAILY_XP_GOAL_MIN &&
    parsedGoal <= DAILY_XP_GOAL_MAX;

  const saveGoal = async () => {
    if (!isValidGoal || isSaving) {
      setErrorMessage(`Choose a goal between ${DAILY_XP_GOAL_MIN} and ${DAILY_XP_GOAL_MAX} XP.`);
      return;
    }
    setIsSaving(true);
    setErrorMessage(null);
    try {
      const updated = await updateDailyGoal(parsedGoal);
      onUpdated?.(updated);
      bumpLearnerRevision();
      pushToast(DAILY_GOAL_UPDATED_TOAST, "success");
      setIsOpen(false);
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Could not update the daily goal.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-duo-text">Daily XP Goal</h2>
          <p className="mt-1 text-sm font-semibold text-duo-muted">
            {stats.today_xp} / {stats.daily_xp_goal} XP
          </p>
        </div>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-label="Edit daily XP goal"
          onClick={() => {
            setDraftGoal(String(stats.daily_xp_goal));
            setIsOpen((current) => !current);
          }}
          className="rounded-xl px-2 py-1 text-xs font-extrabold uppercase tracking-wide text-duo-blue hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
        >
          Edit
        </button>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full bg-duo-locked">
        <div
          className="h-full rounded-full bg-duo-gold"
          style={{ width: `${Math.round(ratio * 100)}%` }}
        />
      </div>
      {isOpen ? (
        <div
          role="dialog"
          aria-label="Edit daily XP goal"
          className="absolute top-full right-0 z-40 mt-2 w-64 rounded-2xl border-2 border-duo-border bg-duo-elevated p-4 shadow-sm"
        >
          <label className="block text-sm font-extrabold text-duo-text" htmlFor="daily-xp-goal">
            Daily XP goal
          </label>
          <input
            id="daily-xp-goal"
            type="number"
            min={DAILY_XP_GOAL_MIN}
            max={DAILY_XP_GOAL_MAX}
            value={draftGoal}
            onChange={(event) => setDraftGoal(event.target.value)}
            className="mt-2 w-full rounded-xl border-2 border-duo-border px-3 py-2 font-semibold text-duo-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
          />
          {errorMessage ? (
            <p className="mt-2 text-sm font-semibold text-duo-red">{errorMessage}</p>
          ) : null}
          <TactileButton
            className="mt-3 w-full"
            disabled={!isValidGoal || isSaving}
            onClick={() => {
              void saveGoal();
            }}
          >
            {isSaving ? "Saving…" : "Save"}
          </TactileButton>
        </div>
      ) : null}
    </div>
  );
}
