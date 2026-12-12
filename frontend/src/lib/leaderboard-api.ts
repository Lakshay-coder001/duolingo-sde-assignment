import { apiGet } from "@/lib/api-client";
import { API_PATH_LEADERBOARD } from "@/lib/constants";
import { parseLeaderboard } from "@/lib/parse-leaderboard";
import type { LeaderboardResponse } from "@/types/leaderboard";

/**
 * Load the seeded leaderboard used by the Stage 4 preview card.
 */
export async function fetchLeaderboard(): Promise<LeaderboardResponse> {
  return parseLeaderboard(await apiGet(API_PATH_LEADERBOARD));
}
