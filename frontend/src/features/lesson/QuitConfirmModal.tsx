"use client";

import { TactileButton } from "@/components/ui/TactileButton";
import { LESSON_QUIT_COPY } from "@/lib/constants";

type QuitConfirmModalProps = {
  isOpen: boolean;
  isLeaving: boolean;
  onKeepLearning: () => void;
  onEndSession: () => void;
};

/**
 * Confirm quit before abandoning the in-progress session.
 */
export function QuitConfirmModal({
  isOpen,
  isLeaving,
  onKeepLearning,
  onEndSession,
}: QuitConfirmModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quit lesson"
        className="w-full max-w-md rounded-2xl border-2 border-duo-border bg-duo-elevated p-6 shadow-lg"
      >
        <h2 className="text-2xl font-extrabold text-duo-text">Wait, don&apos;t go!</h2>
        <p className="mt-2 font-semibold text-duo-muted">{LESSON_QUIT_COPY}</p>
        <div className="mt-6 flex flex-col gap-3">
          <TactileButton onClick={onKeepLearning}>Keep Learning</TactileButton>
          <TactileButton tone="gray" disabled={isLeaving} onClick={onEndSession}>
            {isLeaving ? "Ending…" : "End Session"}
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
