"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { CourseFlag } from "@/components/gamification/CourseFlag";
import { SuperFlyingMascot } from "@/components/gamification/SuperFlyingMascot";
import { StatsBar } from "@/components/layout/StatsBar";
import { SetYourStatusCard } from "@/features/leaderboard/SetYourStatusCard";
import { DailyGoalEditor } from "@/features/learning-path/DailyGoalEditor";
import { ProfileSocialCards } from "@/features/profile/ProfileSocialCards";
import { ResetDemoProgressButton } from "@/features/settings/ResetDemoProgressButton";
import { SettingsSidebarCards } from "@/features/settings/SettingsSidebarCards";
import { ErrorRetry } from "@/components/ui/ErrorRetry";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { TactileButton } from "@/components/ui/TactileButton";
import {
  FOOTER_INFO_LINKS,
  FRIENDS_COMING_SOON,
  INFO_SECTION_COMING_SOON,
  LEADERBOARD_PREVIEW_COUNT,
  MORE_LANGUAGES_COMING_SOON,
  RIGHT_SIDEBAR_BOTTOM_GAP_PX,
  RIGHT_SIDEBAR_STICKY_TOP_PX,
  SUPER_SHOP_COMING_SOON,
} from "@/lib/constants";
import { fetchLeaderboard } from "@/lib/leaderboard-api";
import { fetchLearnerStats } from "@/lib/stats-api";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import type { LeaderboardEntry } from "@/types/leaderboard";
import type { LearnerStats } from "@/types/stats";

/**
 * Desktop right rail. Stats stay pinned at the top. The cards and footer stack
 * stick at the bottom once scrolling would otherwise leave empty space on the right.
 */
export function RightSidebar() {
  const [stats, setStats] = useState<LearnerStats | null>(null);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [requestId, setRequestId] = useState(0);
  const [stickyTop, setStickyTop] = useState(RIGHT_SIDEBAR_STICKY_TOP_PX);
  const cardsRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();
  const isLeaderboardRoute = pathname === "/leaderboard";
  const isProfileRoute = pathname === "/profile";
  const isSettingsRoute = pathname === "/settings";
  const pinCardsToTop = isLeaderboardRoute || isProfileRoute || isSettingsRoute;
  const learnerRevision = useUiStore((state) => state.learnerRevision);
  const pushToast = useToastStore((state) => state.pushToast);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchLearnerStats(), fetchLeaderboard()])
      .then(([statsPayload, leaderboardPayload]) => {
        if (cancelled) {
          return;
        }
        setStats(statsPayload);
        setEntries(leaderboardPayload.entries);
        setErrorMessage(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        setErrorMessage(error instanceof Error ? error.message : "Unable to load sidebar cards.");
        setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [learnerRevision, requestId]);

  const retrySidebar = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setRequestId((current) => current + 1);
  }, []);

  useEffect(() => {
    const cardsNode = cardsRef.current;

    /**
     * `/learn` pins the cards stack just below the sticky stats row until it no
     * longer fits, then pins its bottom above the viewport. `/leaderboard`,
     * `/profile`, and `/settings` keep their route-specific cards at
     * `RIGHT_SIDEBAR_STICKY_TOP_PX`.
     */
    const updateStickyTop = () => {
      if (pinCardsToTop) {
        setStickyTop(RIGHT_SIDEBAR_STICKY_TOP_PX);
        return;
      }
      const height = cardsNode?.offsetHeight ?? 0;
      const nextTop = Math.min(
        RIGHT_SIDEBAR_STICKY_TOP_PX,
        window.innerHeight - height - RIGHT_SIDEBAR_BOTTOM_GAP_PX,
      );
      setStickyTop(nextTop);
    };

    const frameId = window.requestAnimationFrame(updateStickyTop);
    const observer =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(updateStickyTop);
    if (cardsNode && observer) {
      observer.observe(cardsNode);
    }
    window.addEventListener("resize", updateStickyTop);
    return () => {
      window.cancelAnimationFrame(frameId);
      observer?.disconnect();
      window.removeEventListener("resize", updateStickyTop);
    };
  }, [isLoading, stats, errorMessage, entries.length, pinCardsToTop]);

  const previewEntries = entries.slice(0, LEADERBOARD_PREVIEW_COUNT);
  const currentLearner = entries.find((entry) => entry.is_current_user);

  return (
    <aside className="hidden w-[368px] shrink-0 lg:block">
      <div className="sticky top-0 z-30 bg-duo-surface px-4 py-3 dark:bg-duo-page">
        <StatsBar placement="sidebar" />
      </div>
      <div
        ref={cardsRef}
        className={`sticky flex flex-col gap-3 px-4 ${pinCardsToTop ? "top-[68px] pb-4" : "pb-8"}`}
        style={{ top: pinCardsToTop ? RIGHT_SIDEBAR_STICKY_TOP_PX : stickyTop }}
      >
        {isLoading ? (
          <>
            <SkeletonBlock className="h-28" />
            <SkeletonBlock className="h-36" />
            <SkeletonBlock className="h-40" />
          </>
        ) : null}

        {!isLoading && errorMessage ? (
          <ErrorRetry
            title="Could not load sidebar"
            message={errorMessage}
            onRetry={retrySidebar}
          />
        ) : null}

        {!isLoading && !errorMessage && stats ? (
          <>
            {isLeaderboardRoute ? (
              <SetYourStatusCard />
            ) : isProfileRoute ? (
              <ProfileSocialCards />
            ) : isSettingsRoute ? (
              <>
                <SettingsSidebarCards />
                <ResetDemoProgressButton />
              </>
            ) : (
              <>
                <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-3">
                  <div className="flex items-center gap-3">
                    <CourseFlag className="h-8 w-12" />
                    <div>
                      <p className="font-extrabold text-duo-text">Spanish</p>
                      <p className="text-sm font-semibold text-duo-muted">
                        {MORE_LANGUAGES_COMING_SOON}
                      </p>
                    </div>
                  </div>
                </section>

                <section className="overflow-visible rounded-2xl border-2 border-duo-border bg-duo-surface p-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="inline-flex -skew-x-[10deg] rounded-md bg-[linear-gradient(90deg,#2EE59D_0%,#1CB0F6_36%,#8549BA_68%,#FF86D0_100%)] px-2.5 py-0.5 text-[11px] font-extrabold italic tracking-wide text-white">
                        SUPER
                      </span>
                      <h2 className="mt-2 text-lg font-extrabold text-duo-text">
                        Try Super for free
                      </h2>
                      <p className="mt-1 text-sm font-semibold text-duo-muted">
                        {SUPER_SHOP_COMING_SOON}
                      </p>
                    </div>
                    <SuperFlyingMascot className="h-[5.75rem] w-[5.75rem] shrink-0 overflow-visible" />
                  </div>
                  <TactileButton
                    tone="blue"
                    className="mt-3 w-full !border-[#2A34C4] !bg-[#3B46F1]"
                    onClick={() => pushToast(SUPER_SHOP_COMING_SOON, "info")}
                  >
                    Coming Soon
                  </TactileButton>
                </section>

                <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-3">
                  <DailyGoalEditor stats={stats} onUpdated={setStats} />
                </section>

                <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-duo-text">Leaderboard</h2>
                    <Link
                      href="/leaderboard"
                      className="text-xs font-extrabold uppercase tracking-wide text-duo-blue"
                    >
                      View all
                    </Link>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {previewEntries.map((entry) => (
                      <li key={entry.user_id} className="flex items-center justify-between text-sm">
                        <span className="font-bold text-duo-text">
                          {entry.rank}. {entry.display_name}
                        </span>
                        <span className="font-extrabold text-duo-muted">{entry.total_xp} XP</span>
                      </li>
                    ))}
                  </ul>
                  {currentLearner ? (
                    <p className="mt-3 text-sm font-semibold text-duo-text">
                      You are rank {currentLearner.rank}
                    </p>
                  ) : null}
                  <p className="mt-2 text-sm font-semibold text-duo-muted">{FRIENDS_COMING_SOON}</p>
                </section>
              </>
            )}

            {isSettingsRoute ? null : (
              <nav aria-label="Info" className={`px-1 pb-3 ${pinCardsToTop ? "pt-3" : "pt-4"}`}>
                <div className="flex flex-col items-center gap-4">
                  {FOOTER_INFO_LINKS.map((row, rowIndex) => (
                    <p
                      key={row.join("-")}
                      className={`flex w-full items-center ${
                        rowIndex === 0 ? "justify-between" : "justify-center gap-x-8"
                      }`}
                    >
                      {row.map((label) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() => pushToast(INFO_SECTION_COMING_SOON, "info")}
                          className="text-xs font-extrabold uppercase tracking-[0.08em] text-duo-muted hover:text-duo-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
                        >
                          {label}
                        </button>
                      ))}
                    </p>
                  ))}
                </div>
              </nav>
            )}
          </>
        ) : null}
      </div>
    </aside>
  );
}
