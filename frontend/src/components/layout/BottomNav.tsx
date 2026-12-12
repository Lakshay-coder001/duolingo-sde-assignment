"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { MOBILE_BOTTOM_NAV_HEIGHT_PX } from "@/lib/constants";
import { NAV_ITEMS } from "@/lib/nav-items";

/**
 * Fixed mobile tab bar for Learn, Leaderboard, Profile, and Settings.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      data-testid="mobile-nav"
      aria-label="Mobile primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-duo-border bg-duo-page md:hidden"
      style={{ height: MOBILE_BOTTOM_NAV_HEIGHT_PX }}
    >
      <ul className="grid h-full grid-cols-4">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-[11px] font-extrabold uppercase ${
                  isActive ? "text-duo-nav-active-fg" : "text-duo-nav-inactive"
                }`}
              >
                <span
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                    isActive
                      ? "border-2 border-duo-nav-active-border bg-duo-nav-active"
                      : "border-2 border-transparent"
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
