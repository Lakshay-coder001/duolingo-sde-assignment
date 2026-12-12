import { isRecord, readBoolean, readNumber, readString } from "@/lib/json";
import { parseLearnerStats } from "@/lib/parse-stats";
import type { MilestoneCard, ProfileResponse, UserPublicProfile } from "@/types/profile";

/**
 * Parse the public identity block from `GET /api/v1/profile`.
 *
 * @throws Error when the user payload does not match the profile contract.
 */
function parseUserPublicProfile(payload: unknown): UserPublicProfile {
  if (!isRecord(payload)) {
    throw new Error("Profile returned an unexpected payload.");
  }
  const id = readNumber(payload, "id");
  const username = readString(payload, "username");
  const displayName = readString(payload, "display_name");
  const avatarColor = readString(payload, "avatar_color");
  const createdAt = readString(payload, "created_at");
  if (
    id === null ||
    username === null ||
    displayName === null ||
    avatarColor === null ||
    createdAt === null
  ) {
    throw new Error("Profile returned an unexpected payload.");
  }
  return {
    id,
    username,
    display_name: displayName,
    avatar_color: avatarColor,
    created_at: createdAt,
  };
}

/**
 * Parse one derived milestone card. The Profile screen never unlocks badges locally.
 *
 * @throws Error when a milestone does not match the derived-card contract.
 */
function parseMilestoneCard(payload: unknown): MilestoneCard {
  if (!isRecord(payload)) {
    throw new Error("Profile returned an unexpected payload.");
  }
  const id = readString(payload, "id");
  const title = readString(payload, "title");
  const description = readString(payload, "description");
  const achieved = readBoolean(payload, "achieved");
  if (id === null || title === null || description === null || achieved === null) {
    throw new Error("Profile returned an unexpected payload.");
  }
  return { id, title, description, achieved };
}

/**
 * Parse `GET /api/v1/profile`.
 *
 * @throws Error when the payload does not match the Stage 3/7 profile contract.
 */
export function parseProfile(payload: unknown): ProfileResponse {
  if (!isRecord(payload) || !Array.isArray(payload.milestones)) {
    throw new Error("Profile returned an unexpected payload.");
  }
  const completedSkillsCount = readNumber(payload, "completed_skills_count");
  const totalLessonsCompleted = readNumber(payload, "total_lessons_completed");
  if (completedSkillsCount === null || totalLessonsCompleted === null) {
    throw new Error("Profile returned an unexpected payload.");
  }
  return {
    user: parseUserPublicProfile(payload.user),
    stats: parseLearnerStats(payload.stats),
    completed_skills_count: completedSkillsCount,
    total_lessons_completed: totalLessonsCompleted,
    milestones: payload.milestones.map((milestone) => parseMilestoneCard(milestone)),
  };
}
