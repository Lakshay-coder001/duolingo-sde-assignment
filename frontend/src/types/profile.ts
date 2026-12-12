import type { LearnerStats } from "@/types/stats";

/** Public learner identity shown on the Profile screen. */
export type UserPublicProfile = {
  id: number;
  username: string;
  display_name: string;
  avatar_color: string;
  created_at: string;
};

/** Derived milestone summary. This is not a full badge-unlock engine. */
export type MilestoneCard = {
  id: string;
  title: string;
  description: string;
  achieved: boolean;
};

/** `GET /api/v1/profile` payload used by the Profile screen. */
export type ProfileResponse = {
  user: UserPublicProfile;
  stats: LearnerStats;
  completed_skills_count: number;
  total_lessons_completed: number;
  milestones: MilestoneCard[];
};
