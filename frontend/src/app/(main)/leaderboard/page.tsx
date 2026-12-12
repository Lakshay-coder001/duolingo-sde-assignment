import { LeaderboardView } from "@/features/leaderboard/LeaderboardView";

/**
 * Stage 7 leaderboard route. Ranked learners come from `GET /api/v1/leaderboard`.
 */
export default function LeaderboardPage() {
  return <LeaderboardView />;
}
