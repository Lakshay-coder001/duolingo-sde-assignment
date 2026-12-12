"use client";

import { useState } from "react";

import { TactileButton } from "@/components/ui/TactileButton";
import { DEMO_PROGRESS_RESET_TOAST } from "@/lib/constants";
import { resetDemoProgress } from "@/lib/stats-api";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";

/**
 * Confirmation dialog for restoring the seeded demo learner state.
 */
export function ResetDemoProgressDialog() {
  const isOpen = useUiStore((state) => state.isResetDialogOpen);
  const closeResetDialog = useUiStore((state) => state.closeResetDialog);
  const bumpLearnerRevision = useUiStore((state) => state.bumpLearnerRevision);
  const setCachedCoursePath = useUiStore((state) => state.setCachedCoursePath);
  const pushToast = useToastStore((state) => state.pushToast);
  const [isResetting, setIsResetting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const confirmReset = async () => {
    if (isResetting) {
      return;
    }
    setIsResetting(true);
    setErrorMessage(null);
    try {
      await resetDemoProgress();
      setCachedCoursePath(null);
      bumpLearnerRevision();
      closeResetDialog();
      pushToast(DEMO_PROGRESS_RESET_TOAST, "success");
    } catch (error: unknown) {
      setErrorMessage(error instanceof Error ? error.message : "Could not reset demo progress.");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Reset demo progress"
        className="w-full max-w-md rounded-2xl border-2 border-duo-border bg-duo-elevated p-6 shadow-lg"
      >
        <h2 className="text-2xl font-extrabold text-duo-text">Reset demo progress?</h2>
        <p className="mt-2 font-semibold text-duo-muted">
          This restores Skill 1 progress, XP, hearts, streak, and the daily goal to the starting
          demo state.
        </p>
        {errorMessage ? (
          <p className="mt-2 text-sm font-semibold text-duo-red">{errorMessage}</p>
        ) : null}
        <div className="mt-6 flex flex-col gap-3">
          <TactileButton tone="gray" disabled={isResetting} onClick={closeResetDialog}>
            Cancel
          </TactileButton>
          <TactileButton
            tone="red"
            disabled={isResetting}
            onClick={() => {
              void confirmReset();
            }}
          >
            {isResetting ? "Resetting…" : "Reset demo progress"}
          </TactileButton>
        </div>
      </div>
    </div>
  );
}
