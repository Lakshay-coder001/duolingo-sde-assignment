/** One ranked leaderboard row. */
export type LeaderboardEntry = {
  rank: number;
  user_id: number;
  display_name: string;
  username: string;
  avatar_color: string;
  total_xp: number;
  is_current_user: boolean;
};

/** `GET /api/v1/leaderboard` ordered by XP then id. */
export type LeaderboardResponse = {
  entries: LeaderboardEntry[];
};
