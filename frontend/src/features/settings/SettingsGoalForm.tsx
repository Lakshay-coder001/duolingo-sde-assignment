"use client";

import { useState } from "react";

import { TactileButton } from "@/components/ui/TactileButton";
import {
  DAILY_GOAL_PRESETS,
  DAILY_GOAL_UPDATED_TOAST,
  DAILY_XP_GOAL_MAX,
  DAILY_XP_GOAL_MIN,
} from "@/lib/constants";
import { updateDailyGoal } from "@/lib/stats-api";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import type { LearnerStats } from "@/types/stats";

type SettingsGoalFormProps = {
  stats: LearnerStats;
  onUpdated?: (stats: LearnerStats) => void;
};

/**
 * Settings Daily XP Goal form. The backend validates `10..100`; this control
 * only submits the requested goal and never invents XP.
 */
export function SettingsGoalForm({ stats, onUpdated }: SettingsGoalFormProps) {
  const [draftGoal, setDraftGoal] = useState(String(stats.daily_xp_goal));
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pushToast = useToastStore((state) => state.pushToast);
  const bumpLearnerRevision = useUiStore((state) => state.bumpLearnerRevision);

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
      setDraftGoal(String(updated.daily_xp_goal));
      bumpLearnerRevision();
      pushToast(DAILY_GOAL_UPDATED_TOAST, "success");
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Could not update the daily goal.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        void saveGoal();
      }}
    >
      <h2 className="border-b-2 border-duo-border pb-3 text-xl font-extrabold text-duo-muted">
        Daily goal
      </h2>
      <p className="text-sm font-semibold text-duo-muted">
        {stats.today_xp} / {stats.daily_xp_goal} XP today
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {DAILY_GOAL_PRESETS.map((preset) => {
          const isSelected = parsedGoal === preset;
          return (
            <button
              key={preset}
              type="button"
              aria-pressed={isSelected}
              onClick={() => setDraftGoal(String(preset))}
              className={`min-h-11 rounded-2xl border-2 px-4 text-sm font-extrabold uppercase tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue ${
                isSelected
                  ? "border-duo-nav-active-border bg-duo-nav-active text-duo-blue"
                  : "border-duo-border bg-duo-surface text-duo-text hover:bg-duo-hover"
              }`}
            >
              {preset} XP
            </button>
          );
        })}
      </div>
      <label
        className="mt-4 block text-sm font-extrabold text-duo-text"
        htmlFor="settings-daily-xp-goal"
      >
        Custom daily XP goal
      </label>
      <input
        id="settings-daily-xp-goal"
        type="number"
        min={DAILY_XP_GOAL_MIN}
        max={DAILY_XP_GOAL_MAX}
        value={draftGoal}
        onChange={(event) => setDraftGoal(event.target.value)}
        className="mt-2 w-full rounded-xl border-2 border-duo-border bg-duo-surface px-3 py-2 font-semibold text-duo-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
      />
      {errorMessage ? (
        <p className="mt-2 text-sm font-semibold text-duo-red">{errorMessage}</p>
      ) : null}
      <TactileButton className="mt-4 w-full" disabled={!isValidGoal || isSaving} type="submit">
        {isSaving ? "Saving…" : "Save daily goal"}
      </TactileButton>
    </form>
  );
}
