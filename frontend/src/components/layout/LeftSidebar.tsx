"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useRef, useState } from "react";

import { BrandLogo } from "@/components/layout/BrandLogo";
import { EnglishTestIcon, PodcastNavIcon } from "@/components/layout/NavIcons";
import { useDismissable } from "@/hooks/use-dismissable";
import {
  DAILY_QUESTS_COMING_SOON,
  ENGLISH_TEST_COMING_SOON,
  HELP_CENTER_COMING_SOON,
  PODCAST_COMING_SOON,
  PRACTICE_HUB_COMING_SOON,
  SHOP_SUPER_COMING_SOON,
} from "@/lib/constants";
import { isNavItem, SIDEBAR_NAV_ITEMS } from "@/lib/nav-items";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";

const NAV_LINK_BASE =
  "flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-extrabold uppercase tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue";

const ACTION_TOAST: Record<"practice" | "quests" | "shop", string> = {
  practice: PRACTICE_HUB_COMING_SOON,
  quests: DAILY_QUESTS_COMING_SOON,
  shop: SHOP_SUPER_COMING_SOON,
};

/**
 * Desktop labeled sidebar and tablet icon-only rail with Duolingo's 7 destinations.
 */
export function LeftSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const pushToast = useToastStore((state) => state.pushToast);
  const openResetDialog = useUiStore((state) => state.openResetDialog);
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const moreRef = useRef<HTMLDivElement | null>(null);

  const closeMore = useCallback(() => {
    setIsMoreOpen(false);
  }, []);

  useDismissable(moreRef, isMoreOpen, closeMore);

  return (
    <aside
      data-testid="desktop-nav"
      className="sticky top-0 z-50 hidden h-screen w-[88px] shrink-0 flex-col border-r-2 border-duo-border bg-duo-page px-2 py-5 md:flex lg:w-64 lg:px-4"
    >
      <div className="mb-8 flex justify-center lg:justify-start lg:px-3">
        <span className="lg:hidden">
          <BrandLogo compact />
        </span>
        <span className="hidden lg:inline">
          <BrandLogo />
        </span>
      </div>
      <nav aria-label="Primary" className="flex flex-1 flex-col gap-1.5">
        {SIDEBAR_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          if (isNavItem(item)) {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={`${NAV_LINK_BASE} ${
                  isActive
                    ? "border-2 border-duo-nav-active-border bg-duo-nav-active text-duo-nav-active-fg"
                    : "border-2 border-transparent text-duo-nav-inactive hover:bg-duo-hover"
                }`}
              >
                <Icon className="h-8 w-8 shrink-0" />
                <span className="hidden lg:inline">{item.label}</span>
                <span className="sr-only lg:hidden">{item.label}</span>
              </Link>
            );
          }

          if (item.key === "more") {
            return (
              <div key={item.key} ref={moreRef} className="relative">
                <button
                  type="button"
                  aria-expanded={isMoreOpen}
                  aria-haspopup="menu"
                  aria-label="More"
                  onClick={() => setIsMoreOpen((current) => !current)}
                  className={`${NAV_LINK_BASE} w-full border-2 ${
                    isMoreOpen
                      ? "border-duo-nav-active-border bg-duo-nav-active text-duo-nav-active-fg"
                      : "border-transparent text-duo-nav-inactive hover:bg-duo-hover"
                  }`}
                >
                  <Icon className="h-8 w-8 shrink-0" />
                  <span className="hidden lg:inline">{item.label}</span>
                  <span className="sr-only lg:hidden">{item.label}</span>
                </button>
                {isMoreOpen ? (
                  <div
                    role="menu"
                    aria-label="More options"
                    className="absolute bottom-0 left-full z-50 ml-2 w-72 overflow-hidden rounded-2xl border-2 border-duo-border bg-duo-elevated shadow-md"
                  >
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-extrabold uppercase tracking-wide text-duo-nav-inactive hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
                      onClick={() => {
                        pushToast(ENGLISH_TEST_COMING_SOON, "info");
                        closeMore();
                      }}
                    >
                      <EnglishTestIcon className="h-8 w-8 shrink-0" />
                      Duolingo English Test
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-extrabold uppercase tracking-wide text-duo-nav-inactive hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
                      onClick={() => {
                        pushToast(PODCAST_COMING_SOON, "info");
                        closeMore();
                      }}
                    >
                      <PodcastNavIcon className="h-8 w-8 shrink-0" />
                      Podcast
                    </button>
                    <div className="mx-4 border-t-2 border-duo-border" />
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full px-5 py-3 text-left text-sm font-extrabold uppercase tracking-wide text-duo-nav-inactive hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
                      onClick={() => {
                        closeMore();
                        router.push("/settings");
                      }}
                    >
                      Settings
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full px-5 py-3 text-left text-sm font-extrabold uppercase tracking-wide text-duo-nav-inactive hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
                      onClick={() => {
                        pushToast(HELP_CENTER_COMING_SOON, "info");
                        closeMore();
                      }}
                    >
                      Help
                    </button>
                    <button
                      type="button"
                      role="menuitem"
                      className="flex w-full px-5 py-3 text-left text-sm font-extrabold uppercase tracking-wide text-duo-blue hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
                      onClick={() => {
                        closeMore();
                        openResetDialog();
                      }}
                    >
                      Reset demo progress
                    </button>
                  </div>
                ) : null}
              </div>
            );
          }

          const actionKey = item.key;
          if (actionKey !== "practice" && actionKey !== "quests" && actionKey !== "shop") {
            return null;
          }
          return (
            <button
              key={actionKey}
              type="button"
              onClick={() => pushToast(ACTION_TOAST[actionKey], "info")}
              className={`${NAV_LINK_BASE} border-2 border-transparent text-left text-duo-nav-inactive hover:bg-duo-hover`}
            >
              <Icon className="h-8 w-8 shrink-0" />
              <span className="hidden lg:inline">{item.label}</span>
              <span className="sr-only lg:hidden">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
