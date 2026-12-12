import { SAGE_XP_TARGET, SCHOLAR_SKILL_TARGET, WILDFIRE_STREAK_TARGET } from "@/lib/constants";
import type { ProfileResponse } from "@/types/profile";

export type ProfileAchievementKind = "wildfire" | "sage" | "scholar";

export type ProfileAchievement = {
  id: ProfileAchievementKind;
  title: string;
  subtitle: string;
  current: number;
  target: number;
  level: number;
};

const ACHIEVEMENT_LEVEL_STEP = 1;

/**
 * Clamp progress so achievement bars never overflow the gold track.
 *
 * @param current Live stat value from `/api/v1/profile`.
 * @param target Milestone target derived from existing profile stats.
 */
export function achievementProgressPercent(current: number, target: number): number {
  if (target <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((Math.max(0, current) / target) * 100));
}

/**
 * Derive the three Duolingo-style Profile achievement rows from live stats.
 * These are display summaries, not a badge-unlock engine.
 *
 * @param profile `/api/v1/profile` payload.
 */
export function buildProfileAchievements(profile: ProfileResponse): ProfileAchievement[] {
  const streak = profile.stats.current_streak;
  const totalXp = profile.stats.total_xp;
  const completedSkills = profile.completed_skills_count;

  return [
    {
      id: "wildfire",
      title: "Wildfire",
      subtitle: `Reach a ${WILDFIRE_STREAK_TARGET} day streak`,
      current: streak,
      target: WILDFIRE_STREAK_TARGET,
      level: streak >= WILDFIRE_STREAK_TARGET ? 2 : ACHIEVEMENT_LEVEL_STEP,
    },
    {
      id: "sage",
      title: "Sage",
      subtitle: `Earn ${SAGE_XP_TARGET} XP`,
      current: totalXp,
      target: SAGE_XP_TARGET,
      level: totalXp >= SAGE_XP_TARGET ? 2 : ACHIEVEMENT_LEVEL_STEP,
    },
    {
      id: "scholar",
      title: "Scholar",
      subtitle: `Complete ${SCHOLAR_SKILL_TARGET} skills`,
      current: completedSkills,
      target: SCHOLAR_SKILL_TARGET,
      level: completedSkills >= SCHOLAR_SKILL_TARGET ? 2 : ACHIEVEMENT_LEVEL_STEP,
    },
  ];
}
