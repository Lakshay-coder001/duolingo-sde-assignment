import type { ComponentType } from "react";

import {
  LeaderboardNavIcon,
  LearnNavIcon,
  MoreNavIcon,
  PracticeNavIcon,
  ProfileNavIcon,
  QuestsNavIcon,
  SettingsNavIcon,
  ShopNavIcon,
} from "@/components/layout/NavIcons";

export type NavIconComponent = ComponentType<{ className?: string }>;

export type NavHref = "/learn" | "/leaderboard" | "/profile" | "/settings";

export type NavItem = {
  href: NavHref;
  label: string;
  icon: NavIconComponent;
};

export type SidebarActionItem = {
  key: "practice" | "quests" | "shop" | "more";
  label: string;
  icon: NavIconComponent;
};

/** MUST-HAVE navigation items for desktop, tablet, and mobile shells. */
export const NAV_ITEMS: NavItem[] = [
  { href: "/learn", label: "Learn", icon: LearnNavIcon },
  { href: "/leaderboard", label: "Leaderboard", icon: LeaderboardNavIcon },
  { href: "/profile", label: "Profile", icon: ProfileNavIcon },
  { href: "/settings", label: "Settings", icon: SettingsNavIcon },
];

/**
 * Desktop/tablet left-rail order matching Duolingo's 7 destinations.
 * Practice, Quests, Shop, and MORE stay UI-only placeholders except MORE's Settings link.
 */
export const SIDEBAR_NAV_ITEMS: Array<NavItem | SidebarActionItem> = [
  { href: "/learn", label: "Learn", icon: LearnNavIcon },
  { key: "practice", label: "Practice", icon: PracticeNavIcon },
  { href: "/leaderboard", label: "Leaderboard", icon: LeaderboardNavIcon },
  { key: "quests", label: "Quests", icon: QuestsNavIcon },
  { key: "shop", label: "Shop", icon: ShopNavIcon },
  { href: "/profile", label: "Profile", icon: ProfileNavIcon },
  { key: "more", label: "More", icon: MoreNavIcon },
];

/**
 * Type guard for real App Router destinations in the sidebar list.
 */
export function isNavItem(item: NavItem | SidebarActionItem): item is NavItem {
  return "href" in item;
}
