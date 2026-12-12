const JOINED_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * Format a UTC ISO timestamp as a Duolingo-style `Joined Month Year` label.
 *
 * @param createdAtIso UTC datetime string from `/api/v1/profile`.
 * @returns Localized joined-date copy, or a fallback when the timestamp is invalid.
 */
export function formatJoinedDate(createdAtIso: string): string {
  const createdAt = new Date(createdAtIso);
  if (Number.isNaN(createdAt.getTime())) {
    return "Joined recently";
  }
  return `Joined ${JOINED_DATE_FORMATTER.format(createdAt)}`;
}

/**
 * Return the uppercase initial used by avatar circles.
 *
 * @param displayName Learner display name from the backend.
 */
export function learnerInitial(displayName: string): string {
  const trimmed = displayName.trim();
  return trimmed.length > 0 ? trimmed.charAt(0).toUpperCase() : "?";
}
