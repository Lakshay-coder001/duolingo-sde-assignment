import { ProfileView } from "@/features/profile/ProfileView";

/**
 * Profile route. Identity, stats, and achievements come from `GET /api/v1/profile`.
 */
export default function ProfilePage() {
  return <ProfileView />;
}
