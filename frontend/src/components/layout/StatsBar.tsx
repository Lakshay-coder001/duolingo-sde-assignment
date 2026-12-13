"use client";

import { Check, Lock, Zap } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { CourseFlag } from "@/components/gamification/CourseFlag";
import { FlameStatIcon, GemStatIcon, HeartStatIcon } from "@/components/layout/StatsIcons";
import { ErrorRetry } from "@/components/ui/ErrorRetry";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { TactileButton } from "@/components/ui/TactileButton";
import { useDismissable } from "@/hooks/use-dismissable";
import {
  FRIENDS_COMING_SOON,
  HEART_COUNTDOWN_TICK_MS,
  HEART_RESTORED_TOAST,
  MORE_LANGUAGES_COMING_SOON,
  STATS_POPOVER_HOVER_CLOSE_MS,
  STREAK_SOCIETY_COMING_SOON,
} from "@/lib/constants";
import { formatHeartCountdown } from "@/lib/format-countdown";
import { fetchLearnerStats, practiceHeart } from "@/lib/stats-api";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import type { LearnerStats } from "@/types/stats";

type StatsLoadState = "loading" | "ready" | "error";

type StatsBarPlacement = "header" | "sidebar";

type StatsPopoverId = "streak" | "hearts" | "gems" | "course" | null;

type StatsBarProps = {
  placement?: StatsBarPlacement;
};

const WEEKDAY_LABELS = ["M", "T", "W", "T", "F", "S", "S"] as const;
const FRIEND_STREAK_SRC = "/icons/friend-streak.png";

/**
 * Convert a UTC `Date#getUTCDay` value into a Monday-first index.
 *
 * @param utcDay Sunday is `0`; Saturday is `6`.
 */
function mondayFirstIndex(utcDay: number): number {
  return utcDay === 0 ? 6 : utcDay - 1;
}

/**
 * Mark the current UTC week's completed streak days.
 * Today is included only when `todayXp > 0`. The filled count follows `currentStreak`.
 *
 * @param todayIndex Monday-first index for the current UTC weekday.
 * @param currentStreak Authoritative consecutive-day streak from the stats API.
 * @param todayXp XP earned on the current UTC date.
 */
function completedWeekdayIndexes(
  todayIndex: number,
  currentStreak: number,
  todayXp: number,
): Set<number> {
  const completed = new Set<number>();
  if (currentStreak <= 0) {
    return completed;
  }

  const todayActive = todayXp > 0;
  const startOffset = todayActive ? 0 : 1;
  for (let step = 0; step < currentStreak; step += 1) {
    const offset = startOffset + step;
    completed.add((todayIndex - offset + 7) % 7);
    if (completed.size === WEEKDAY_LABELS.length) {
      break;
    }
  }
  return completed;
}

/**
 * Sticky header stats with interactive streak, gems, hearts, and course popovers.
 * Values always come from `GET /api/v1/me/stats`; the client never invents XP or hearts.
 * Desktop (`lg`) renders this bar at the top of the right rail; smaller screens keep
 * the sticky page header. Popover open state stays local to this instance so the
 * hidden sibling `StatsBar` cannot dismiss a click on the visible popover.
 */
export function StatsBar({ placement = "header" }: StatsBarProps) {
  const [loadState, setLoadState] = useState<StatsLoadState>("loading");
  const [stats, setStats] = useState<LearnerStats | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [isPracticing, setIsPracticing] = useState(false);
  const [requestId, setRequestId] = useState(0);
  const [openPopover, setOpenPopover] = useState<StatsPopoverId>(null);
  const setOpenSkillId = useUiStore((state) => state.setOpenSkillId);
  const learnerRevision = useUiStore((state) => state.learnerRevision);
  const bumpLearnerRevision = useUiStore((state) => state.bumpLearnerRevision);
  const pushToast = useToastStore((state) => state.pushToast);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const openedByHoverRef = useRef(false);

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

  /**
   * Cancel a pending hover-close so the pointer can travel into the popover.
   */
  const cancelHoverClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const closePopover = useCallback(() => {
    cancelHoverClose();
    openedByHoverRef.current = false;
    setOpenPopover(null);
  }, [cancelHoverClose]);

  /**
   * Toggle one stats popover and close any open skill popover so only one overlay
   * stays active at a time. A click that immediately follows hover-open keeps the
   * popover visible so desktop hover and click tests share the same open state.
   */
  const togglePopover = (popoverId: Exclude<StatsPopoverId, null>) => {
    cancelHoverClose();
    setOpenSkillId(null);
    // Capture and clear the hover flag outside the updater. React Strict Mode
    // replays updaters, so mutating the ref inside setState would close a
    // popover that hover just opened.
    const openedByHover = openedByHoverRef.current;
    openedByHoverRef.current = false;
    setOpenPopover((current) => {
      if (current === popoverId && openedByHover) {
        return popoverId;
      }
      return current === popoverId ? null : popoverId;
    });
  };

  /**
   * Open a stats popover from pointer hover and close any skill overlay.
   */
  const openPopoverFromHover = (popoverId: Exclude<StatsPopoverId, null>) => {
    cancelHoverClose();
    openedByHoverRef.current = true;
    setOpenPopover(popoverId);
    setOpenSkillId(null);
  };

  /**
   * Close the hover-opened popover after a short delay so the pointer can reach CTAs.
   */
  const scheduleHoverClose = () => {
    cancelHoverClose();
    closeTimerRef.current = window.setTimeout(() => {
      closePopover();
    }, STATS_POPOVER_HOVER_CLOSE_MS);
  };

  useEffect(() => {
    return () => {
      cancelHoverClose();
    };
  }, [cancelHoverClose]);

  useEffect(() => {
    if (countdown === null || countdown <= 0) {
      return;
    }
    const timer = window.setInterval(() => {
      setCountdown((current) => (current === null ? current : Math.max(0, current - 1)));
    }, HEART_COUNTDOWN_TICK_MS);
    return () => window.clearInterval(timer);
  }, [countdown]);

  useDismissable(popoverRef, openPopover !== null, closePopover);

  /**
   * Restore one heart through the practice endpoint and refresh local stats.
   */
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
      : "sticky top-0 z-50 border-b-2 border-duo-border bg-duo-page px-3 py-2";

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

  const todayIndex = mondayFirstIndex(new Date().getUTCDay());
  const completedDays = completedWeekdayIndexes(todayIndex, stats.current_streak, stats.today_xp);
  const streakMessage =
    stats.today_xp > 0
      ? "Great job extending your streak today!"
      : "Do a lesson today to extend your streak!";

  return (
    <header className={shellClass}>
      <div
        ref={popoverRef}
        className="relative flex items-center justify-end gap-1 sm:gap-3"
        onMouseEnter={cancelHoverClose}
        onMouseLeave={scheduleHoverClose}
      >
        <button
          type="button"
          aria-expanded={openPopover === "course"}
          aria-haspopup="dialog"
          aria-label="Course language"
          onClick={() => togglePopover("course")}
          onMouseEnter={() => openPopoverFromHover("course")}
          className="rounded-xl p-2 hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
        >
          <CourseFlag className="h-6 w-9" />
        </button>
        <button
          type="button"
          aria-expanded={openPopover === "streak"}
          aria-haspopup="dialog"
          aria-label={`Streak ${stats.current_streak}`}
          onClick={() => togglePopover("streak")}
          onMouseEnter={() => openPopoverFromHover("streak")}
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
          aria-expanded={openPopover === "gems"}
          aria-haspopup="dialog"
          aria-label={`Gems ${stats.gems}`}
          onClick={() => togglePopover("gems")}
          onMouseEnter={() => openPopoverFromHover("gems")}
          className="inline-flex items-center gap-1 rounded-xl px-2 py-1 font-extrabold text-duo-blue hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
        >
          <GemStatIcon className="h-6 w-6" />
          {stats.gems}
        </button>
        <button
          type="button"
          aria-expanded={openPopover === "hearts"}
          aria-haspopup="dialog"
          aria-label={`Hearts ${stats.hearts} of ${stats.max_hearts}`}
          onClick={() => togglePopover("hearts")}
          onMouseEnter={() => openPopoverFromHover("hearts")}
          className="inline-flex items-center gap-1 rounded-xl px-2 py-1 font-extrabold text-duo-red hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
        >
          <HeartStatIcon className="h-6 w-6" />
          {stats.hearts}
        </button>

        {openPopover === "course" ? (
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

        {openPopover === "streak" ? (
          <div
            role="dialog"
            aria-label="Streak details"
            className="absolute top-12 right-0 z-40 w-80 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-2xl border-2 border-duo-border bg-duo-elevated shadow-sm"
          >
            <div className="relative overflow-hidden bg-[#FFF4CC] px-4 pt-4 pb-3 dark:bg-[#3A2E14]">
              <FlameStatIcon className="pointer-events-none absolute top-3 right-3 h-20 w-20 opacity-35" />
              <p className="relative text-2xl font-extrabold text-[#E0A100] dark:text-duo-gold">
                {stats.current_streak} day streak
              </p>
              <p className="relative mt-2 max-w-[13.5rem] text-sm font-semibold text-duo-muted">
                {streakMessage}
              </p>
              <p className="relative mt-1 text-xs font-extrabold text-duo-muted">
                Longest streak: {stats.longest_streak}
              </p>
              <div className="relative mt-4 rounded-2xl bg-white px-3 py-3 dark:bg-duo-elevated">
                <div className="flex items-center justify-between gap-1">
                  {WEEKDAY_LABELS.map((label, index) => {
                    const isToday = index === todayIndex;
                    const isComplete = completedDays.has(index);
                    return (
                      <div key={`${label}-${index}`} className="flex flex-col items-center gap-1.5">
                        <span
                          data-today={isToday ? "true" : "false"}
                          className={`text-xs font-extrabold ${
                            isToday ? "text-duo-orange" : "text-duo-muted"
                          }`}
                        >
                          {label}
                        </span>
                        <span
                          data-streak-day={isComplete ? "complete" : "empty"}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-full ${
                            isComplete
                              ? "bg-duo-orange text-white"
                              : "bg-[#E5E5E5] dark:bg-duo-locked"
                          }`}
                        >
                          {isComplete ? (
                            <Check className="h-4 w-4" strokeWidth={3.5} aria-hidden="true" />
                          ) : null}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 p-3">
              <div className="relative overflow-hidden rounded-2xl bg-[#FF7A1A] px-3 py-3 text-white">
                {/* Friend Streaks artwork is a public PNG; a plain image tag matches the other icon swaps. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={FRIEND_STREAK_SRC}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-0 h-[5.5rem] w-[5.5rem] object-contain"
                />
                <div className="relative ml-[5.25rem]">
                  <p className="text-base font-extrabold">Friend Streaks</p>
                  <p className="mt-0.5 text-sm font-semibold text-white/90">
                    0 active Friend Streaks
                  </p>
                  <button
                    type="button"
                    onClick={() => pushToast(FRIENDS_COMING_SOON, "info")}
                    className="mt-3 inline-flex min-h-10 w-full items-center justify-center rounded-2xl border-b-4 border-[#E5E5E5] bg-white px-3 text-sm font-extrabold uppercase tracking-wide text-[#FF7A1A] hover:bg-[#FFF7F0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:translate-y-0.5 active:border-b-0"
                  >
                    VIEW LIST
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-duo-border px-3 py-3">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-duo-locked text-duo-muted">
                    <Lock className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-extrabold text-duo-text">Streak Society</p>
                    <p className="mt-1 text-sm font-semibold text-duo-muted">
                      Reach a 7 day streak to join the Streak Society and earn exclusive rewards.
                    </p>
                  </div>
                </div>
              </div>

              <TactileButton
                tone="blue"
                className="w-full"
                onClick={() => pushToast(STREAK_SOCIETY_COMING_SOON, "info")}
              >
                VIEW MORE
              </TactileButton>
            </div>
          </div>
        ) : null}

        {openPopover === "gems" ? (
          <div
            role="dialog"
            aria-label="Gems details"
            className="absolute top-12 right-0 z-40 w-64 rounded-2xl border-2 border-duo-border bg-duo-elevated p-4 shadow-sm"
          >
            <p className="font-extrabold text-duo-blue">{stats.gems} gems</p>
            <p className="mt-1 text-sm font-semibold text-duo-muted">Mocked gem balance</p>
          </div>
        ) : null}

        {openPopover === "hearts" ? (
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
