import { TactileButton } from "@/components/ui/TactileButton";

type ErrorRetryProps = {
  title: string;
  message: string;
  onRetry: () => void;
  retryLabel?: string;
};

/**
 * Compact error card with a retry action for failed Stage 4 API reads.
 */
export function ErrorRetry({ title, message, onRetry, retryLabel = "Try again" }: ErrorRetryProps) {
  return (
    <div
      role="alert"
      className="rounded-2xl border-2 border-duo-border bg-duo-surface p-5 text-center"
    >
      <p className="text-lg font-extrabold text-duo-red">{title}</p>
      <p className="mt-2 text-sm font-semibold text-duo-text">{message}</p>
      <TactileButton className="mt-4 w-full" onClick={onRetry}>
        {retryLabel}
      </TactileButton>
    </div>
  );
}
