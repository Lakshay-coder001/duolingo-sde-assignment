import { SettingsView } from "@/features/settings/SettingsView";

/**
 * Preferences route. Daily goal editing uses live `/me/stats` and `/me/goal`. Dark mode is the only authorized bonus control on this screen.
 */
export default function SettingsPage() {
  return <SettingsView />;
}
