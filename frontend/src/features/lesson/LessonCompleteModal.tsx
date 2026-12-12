"use client";

import { DuoMascot } from "@/components/gamification/DuoMascot";
import { TactileButton } from "@/components/ui/TactileButton";
import type { CompleteResult } from "@/types/session";

type LessonCompleteModalProps = {
  result: CompleteResult | null;
  onContinue: () => void;
};

/**
 * Celebration card after a successful `/complete` response.
 */
export function LessonCompleteModal({ result, onContinue }: LessonCompleteModalProps) {
  if (!result) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Lesson complete"
        className="w-full max-w-md rounded-2xl border-2 border-duo-border bg-duo-elevated p-6 text-center shadow-lg"
      >
        <DuoMascot className="mx-auto h-28 w-28" />
        <h2 className="mt-2 text-3xl font-extrabold text-duo-gold">Lesson complete!</h2>
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-2xl border-2 border-duo-border p-3">
            <p className="text-xs font-extrabold uppercase text-duo-muted">XP</p>
            <p className="text-xl font-extrabold text-duo-gold">+{result.xp_awarded}</p>
          </div>
          <div className="rounded-2xl border-2 border-duo-border p-3">
            <p className="text-xs font-extrabold uppercase text-duo-muted">Accuracy</p>
            <p className="text-xl font-extrabold text-duo-green">{result.accuracy_percent}%</p>
          </div>
          <div className="rounded-2xl border-2 border-duo-border p-3">
            <p className="text-xs font-extrabold uppercase text-duo-muted">Streak</p>
            <p className="text-xl font-extrabold text-duo-orange">{result.stats.current_streak}</p>
          </div>
        </div>
        <p className="mt-3 text-sm font-semibold text-duo-muted">
          Daily goal {result.stats.today_xp} / {result.stats.daily_xp_goal} XP
        </p>
        <TactileButton className="mt-6 w-full" onClick={onContinue}>
          Continue
        </TactileButton>
      </div>
    </div>
  );
}
