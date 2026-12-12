import { isRecord, readBoolean, readNumber, readString } from "@/lib/json";
import type { LeaderboardEntry, LeaderboardResponse } from "@/types/leaderboard";

/**
 * Parse one leaderboard row from an unknown JSON object.
 */
function parseLeaderboardEntry(payload: unknown): LeaderboardEntry | null {
  if (!isRecord(payload)) {
    return null;
  }
  const rank = readNumber(payload, "rank");
  const userId = readNumber(payload, "user_id");
  const displayName = readString(payload, "display_name");
  const username = readString(payload, "username");
  const avatarColor = readString(payload, "avatar_color");
  const totalXp = readNumber(payload, "total_xp");
  const isCurrentUser = readBoolean(payload, "is_current_user");
  if (
    rank === null ||
    userId === null ||
    displayName === null ||
    username === null ||
    avatarColor === null ||
    totalXp === null ||
    isCurrentUser === null
  ) {
    return null;
  }
  return {
    rank,
    user_id: userId,
    display_name: displayName,
    username,
    avatar_color: avatarColor,
    total_xp: totalXp,
    is_current_user: isCurrentUser,
  };
}

/**
 * Parse `GET /api/v1/leaderboard`.
 *
 * @throws Error when the payload does not match the Stage 3 leaderboard contract.
 */
export function parseLeaderboard(payload: unknown): LeaderboardResponse {
  if (!isRecord(payload) || !Array.isArray(payload.entries)) {
    throw new Error("Leaderboard returned an unexpected payload.");
  }
  const entries: LeaderboardEntry[] = [];
  for (const entryPayload of payload.entries) {
    const entry = parseLeaderboardEntry(entryPayload);
    if (!entry) {
      throw new Error("Leaderboard returned an unexpected payload.");
    }
    entries.push(entry);
  }
  return { entries };
}
