import { create } from "zustand";

import { TOAST_DURATION_MS } from "@/lib/constants";

export type ToastTone = "success" | "error" | "info";

export type ToastItem = {
  id: string;
  message: string;
  tone: ToastTone;
};

type ToastStoreState = {
  toasts: ToastItem[];
};

type ToastStoreActions = {
  /** Push a non-blocking toast and auto-dismiss it after `TOAST_DURATION_MS`. */
  pushToast: (message: string, tone?: ToastTone) => void;
  /** Remove one toast from the stack. */
  dismissToast: (id: string) => void;
};

let toastSequence = 0;

/**
 * Transient toast stack. Backend stats remain authoritative; toasts only
 * announce UI feedback such as Coming Soon notices or retry failures.
 */
export const useToastStore = create<ToastStoreState & ToastStoreActions>((set, get) => ({
  toasts: [],
  pushToast: (message: string, tone: ToastTone = "info") => {
    toastSequence += 1;
    const id = `toast-${toastSequence}`;
    set({ toasts: [...get().toasts, { id, message, tone }] });
    window.setTimeout(() => {
      get().dismissToast(id);
    }, TOAST_DURATION_MS);
  },
  dismissToast: (id: string) => {
    set({ toasts: get().toasts.filter((toast) => toast.id !== id) });
  },
}));
