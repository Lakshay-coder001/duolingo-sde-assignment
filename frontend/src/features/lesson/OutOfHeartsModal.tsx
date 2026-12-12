"use client";

import { HeartStatIcon } from "@/components/layout/StatsIcons";
import { TactileButton } from "@/components/ui/TactileButton";

type OutOfHeartsModalProps = {
  isOpen: boolean;
  isPracticing: boolean;
  onPractice: () => void;
  onBackToPath: () => void;
};

/**
 * Failure card shown when a session ends at zero hearts.
 */
export function OutOfHeartsModal({
  isOpen,
  isPracticing,
  onPractice,
  onBackToPath,
}: OutOfHeartsModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Out of hearts"
        className="w-full max-w-md rounded-2xl border-2 border-duo-border bg-duo-elevated p-6 text-center shadow-lg"
      >
        <HeartStatIcon className="mx-auto h-14 w-14 opacity-60" />
        <h2 className="mt-3 text-2xl font-extrabold text-duo-text">You ran out of hearts</h2>
        <p className="mt-2 font-semibold text-duo-muted">
          This lesson failed. Practice to restore a heart, or return to the path.
        </p>
        <div className="mt-6 flex flex-col gap-3">
          <TactileButton disabled={isPracticing} onClick={onPractice}>
            {isPracticing ? "Refilling…" : "Refill (+1 Heart)"}
          </TactileButton>
          <TactileButton tone="gray" onClick={onBackToPath}>
            Back to Path
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
