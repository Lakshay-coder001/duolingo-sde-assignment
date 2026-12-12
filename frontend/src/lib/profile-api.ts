import { apiGet } from "@/lib/api-client";
import { API_PATH_PROFILE } from "@/lib/constants";
import { parseProfile } from "@/lib/parse-profile";
import type { ProfileResponse } from "@/types/profile";

/**
 * Load the current learner profile from `GET /api/v1/profile`.
 * Stats, completed skills, lessons, and milestones stay backend-authoritative.
 */
export async function fetchProfile(): Promise<ProfileResponse> {
  return parseProfile(await apiGet(API_PATH_PROFILE));
}
