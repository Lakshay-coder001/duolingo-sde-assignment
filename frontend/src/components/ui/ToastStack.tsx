"use client";

import { X } from "lucide-react";

import { useToastStore } from "@/store/toast-store";

const TONE_CLASS = {
  success: "border-duo-green bg-duo-correct-bg text-duo-green-shadow",
  error: "border-duo-red bg-duo-incorrect-bg text-duo-red",
  info: "border-duo-border bg-duo-surface text-duo-text",
} as const;

/**
 * Non-blocking toast stack anchored above the mobile bottom nav.
 */
export function ToastStack() {
  const toasts = useToastStore((state) => state.toasts);
  const dismissToast = useToastStore((state) => state.dismissToast);

  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      className="pointer-events-none fixed right-3 bottom-24 z-[60] flex w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-2 md:bottom-6"
      aria-live="polite"
      aria-relevant="additions"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start justify-between gap-3 rounded-2xl border-2 px-4 py-3 shadow-sm ${TONE_CLASS[toast.tone]}`}
        >
          <p className="text-sm font-bold">{toast.message}</p>
          <button
            type="button"
            aria-label="Dismiss notification"
            onClick={() => dismissToast(toast.id)}
            className="rounded-lg p-1 text-current hover:bg-white/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
