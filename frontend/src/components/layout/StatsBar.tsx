"use client";

import { Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { CourseFlag } from "@/components/gamification/CourseFlag";
import { FlameStatIcon, GemStatIcon, HeartStatIcon } from "@/components/layout/StatsIcons";
import { ErrorRetry } from "@/components/ui/ErrorRetry";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { TactileButton } from "@/components/ui/TactileButton";
import { useDismissable } from "@/hooks/use-dismissable";
import {
  HEART_COUNTDOWN_TICK_MS,
  HEART_RESTORED_TOAST,
  MORE_LANGUAGES_COMING_SOON,
} from "@/lib/constants";
import { formatHeartCountdown } from "@/lib/format-countdown";
import { fetchLearnerStats, practiceHeart } from "@/lib/stats-api";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import type { LearnerStats } from "@/types/stats";

type StatsLoadState = "loading" | "ready" | "error";

type StatsBarPlacement = "header" | "sidebar";

type StatsBarProps = {
  placement?: StatsBarPlacement;
};

/**
 * Sticky header stats with interactive streak, gems, hearts, and course popovers.
 * Values always come from `GET /api/v1/me/stats`; the client never invents XP or hearts.
 * Desktop (`lg`) renders this bar at the top of the right rail; smaller screens keep
 * the sticky page header.
 */
export function StatsBar({ placement = "header" }: StatsBarProps) {
  const [loadState, setLoadState] = useState<StatsLoadState>("loading");
  const [stats, setStats] = useState<LearnerStats | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isPracticing, setIsPracticing] = useState(false);
  const [requestId, setRequestId] = useState(0);
  const openStatsPopover = useUiStore((state) => state.openStatsPopover);
  const toggleStatsPopover = useUiStore((state) => state.toggleStatsPopover);
  const closeStatsPopover = useUiStore((state) => state.closeStatsPopover);
  const learnerRevision = useUiStore((state) => state.learnerRevision);
  const bumpLearnerRevision = useUiStore((state) => state.bumpLearnerRevision);
  const pushToast = useToastStore((state) => state.pushToast);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchLearnerStats()
      .then((payload) => {
        if (cancelled) {
          return;
        }
        setStats(payload);
        setCountdown(payload.next_heart_in_seconds);
        setErrorMessage(null);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        setStats(null);
        setLoadState("error");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load stats.");
      });
    return () => {
      cancelled = true;
    };
  }, [learnerRevision, requestId]);

  const retryStats = useCallback(() => {
    setLoadState("loading");
    setErrorMessage(null);
    setRequestId((current) => current + 1);
  }, []);

  useEffect(() => {
    if (countdown === null || countdown <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setCountdown((current) => (current === null ? current : Math.max(0, current - 1)));
    }, HEART_COUNTDOWN_TICK_MS);
    return () => window.clearInterval(timer);
  }, [countdown]);

  useDismissable(popoverRef, openStatsPopover !== null, closeStatsPopover);

  const handlePractice = async () => {
    if (!stats || stats.hearts >= stats.max_hearts || isPracticing) {
      return;
    }
    setIsPracticing(true);
    try {
      const updated = await practiceHeart();
      setStats(updated);
      setCountdown(updated.next_heart_in_seconds);
      bumpLearnerRevision();
      pushToast(HEART_RESTORED_TOAST, "success");
    } catch (error: unknown) {
      pushToast(error instanceof Error ? error.message : "Could not restore a heart.", "error");
    } finally {
      setIsPracticing(false);
    }
  };

  const shellClass =
    placement === "sidebar"
      ? "bg-duo-page px-1 py-1"
      : "sticky top-0 z-30 border-b-2 border-duo-border bg-duo-page px-3 py-2";

  if (loadState === "loading") {
    return (
      <div className={shellClass}>
        <div className="flex items-center justify-end gap-3">
          <SkeletonBlock className="h-8 w-16" />
          <SkeletonBlock className="h-8 w-16" />
          <SkeletonBlock className="h-8 w-16" />
          <SkeletonBlock className="h-8 w-16" />
        </div>
      </div>
    );
  }

  if (loadState === "error" || !stats) {
    return (
      <div className={shellClass}>
        <ErrorRetry
          title="Could not load stats"
          message={errorMessage ?? "Unable to load stats."}
          onRetry={retryStats}
        />
      </div>
    );
  }

  return (
    <header className={shellClass}>
      <div ref={popoverRef} className="relative flex items-center justify-end gap-1 sm:gap-3">
        <button
          type="button"
          aria-expanded={openStatsPopover === "course"}
          aria-haspopup="dialog"
          aria-label="Course language"
          onClick={() => toggleStatsPopover("course")}
          className="rounded-xl p-2 hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
        >
          <CourseFlag className="h-6 w-9" />
        </button>
        <button
          type="button"
          aria-expanded={openStatsPopover === "streak"}
          aria-haspopup="dialog"
          aria-label={`Streak ${stats.current_streak}`}
          onClick={() => toggleStatsPopover("streak")}
          className="inline-flex items-center gap-1 rounded-xl px-2 py-1 font-extrabold text-duo-orange hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
        >
          <FlameStatIcon className="h-6 w-6" />
          {stats.current_streak}
        </button>
        {placement === "header" ? (
          <span className="hidden items-center gap-1 px-2 font-extrabold text-duo-gold sm:inline-flex">
            <Zap className="h-5 w-5 fill-duo-gold" aria-hidden="true" />
            {stats.total_xp}
          </span>
        ) : null}
        <button
          type="button"
          aria-expanded={openStatsPopover === "gems"}
          aria-haspopup="dialog"
          aria-label={`Gems ${stats.gems}`}
          onClick={() => toggleStatsPopover("gems")}
          className="inline-flex items-center gap-1 rounded-xl px-2 py-1 font-extrabold text-duo-blue hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
        >
          <GemStatIcon className="h-6 w-6" />
          {stats.gems}
        </button>
        <button
          type="button"
          aria-expanded={openStatsPopover === "hearts"}
          aria-haspopup="dialog"
          aria-label={`Hearts ${stats.hearts} of ${stats.max_hearts}`}
          onClick={() => toggleStatsPopover("hearts")}
          className="inline-flex items-center gap-1 rounded-xl px-2 py-1 font-extrabold text-duo-red hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
        >
          <HeartStatIcon className="h-6 w-6" />
          {stats.hearts}
        </button>

        {openStatsPopover === "course" ? (
          <div
            role="dialog"
            aria-label="Course switcher"
            className="absolute top-12 right-0 z-40 w-64 rounded-2xl border-2 border-duo-border bg-duo-elevated p-4 shadow-sm"
          >
            <p className="font-extrabold text-duo-text">Spanish</p>
            <p className="mt-1 text-sm font-semibold text-duo-muted">
              {MORE_LANGUAGES_COMING_SOON}
            </p>
          </div>
        ) : null}

        {openStatsPopover === "streak" ? (
          <div
            role="dialog"
            aria-label="Streak details"
            className="absolute top-12 right-0 z-40 w-64 rounded-2xl border-2 border-duo-border bg-duo-elevated p-4 shadow-sm"
          >
            <p className="font-extrabold text-duo-orange">{stats.current_streak} day streak</p>
            <p className="mt-1 text-sm font-semibold text-duo-text">
              Longest streak: {stats.longest_streak}
            </p>
          </div>
        ) : null}

        {openStatsPopover === "gems" ? (
          <div
            role="dialog"
            aria-label="Gems details"
            className="absolute top-12 right-0 z-40 w-64 rounded-2xl border-2 border-duo-border bg-duo-elevated p-4 shadow-sm"
          >
            <p className="font-extrabold text-duo-blue">{stats.gems} gems</p>
            <p className="mt-1 text-sm font-semibold text-duo-muted">Mocked gem balance</p>
          </div>
        ) : null}

        {openStatsPopover === "hearts" ? (
          <div
            role="dialog"
            aria-label="Hearts details"
            className="absolute top-12 right-0 z-40 w-72 rounded-2xl border-2 border-duo-border bg-duo-elevated p-4 shadow-sm"
          >
            <p className="font-extrabold text-duo-red">
              {stats.hearts}/{stats.max_hearts} hearts
            </p>
            {stats.hearts < stats.max_hearts && countdown !== null ? (
              <p className="mt-1 text-sm font-semibold text-duo-text">
                Next heart in {formatHeartCountdown(countdown)}
              </p>
            ) : (
              <p className="mt-1 text-sm font-semibold text-duo-muted">Hearts are full</p>
            )}
            <TactileButton
              className="mt-3 w-full"
              disabled={stats.hearts >= stats.max_hearts || isPracticing}
              onClick={() => {
                void handlePractice();
              }}
            >
              {isPracticing ? "Refilling…" : "Refill (+1 Heart)"}
            </TactileButton>
          </div>
        ) : null}
      </div>
    </header>
  );
}
