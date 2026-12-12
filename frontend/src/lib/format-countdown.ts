const SECONDS_PER_MINUTE = 60;
const PAD_WIDTH = 2;

/**
 * Format a remaining-seconds countdown as `MM:SS` for the hearts popover.
 */
export function formatHeartCountdown(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / SECONDS_PER_MINUTE);
  const seconds = safeSeconds % SECONDS_PER_MINUTE;
  return `${String(minutes).padStart(PAD_WIDTH, "0")}:${String(seconds).padStart(PAD_WIDTH, "0")}`;
}
