import { AppShell } from "@/components/layout/AppShell";

/**
 * Shared shell for Learn, Leaderboard, Profile, and Settings.
 */
export default function MainLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
