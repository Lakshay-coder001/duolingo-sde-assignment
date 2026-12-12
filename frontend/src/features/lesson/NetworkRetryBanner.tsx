"use client";

import { TactileButton } from "@/components/ui/TactileButton";

type NetworkRetryBannerProps = {
  message: string;
  onRetry: () => void;
};

/**
 * Inline retry banner that keeps the current answer and request id.
 */
export function NetworkRetryBanner({ message, onRetry }: NetworkRetryBannerProps) {
  return (
    <div className="rounded-2xl border-2 border-duo-orange bg-[#fff4e5] px-4 py-3">
      <p className="font-bold text-duo-text">{message}</p>
      <TactileButton tone="gold" className="mt-3" onClick={onRetry}>
        Retry
      </TactileButton>
    </div>
  );
}
