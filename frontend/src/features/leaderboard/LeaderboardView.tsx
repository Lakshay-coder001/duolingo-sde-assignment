"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { LearnerAvatar } from "@/components/gamification/LearnerAvatar";
import { ComingSoonCard } from "@/components/ui/ComingSoonCard";
import { ErrorRetry } from "@/components/ui/ErrorRetry";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { LeagueShield } from "@/features/leaderboard/LeagueShield";
import { RankMedal } from "@/features/leaderboard/RankMedal";
import {
  FRIENDS_COMING_SOON,
  LEAGUE_HEADER_SUBTITLE,
  LOCKED_LEAGUE_SHIELD_COUNT,
} from "@/lib/constants";
import { fetchLeaderboard } from "@/lib/leaderboard-api";
import { useUiStore } from "@/store/ui-store";
import type { LeaderboardEntry } from "@/types/leaderboard";

type LeaderboardLoadState = "loading" | "ready" | "error";

const LOCKED_SHIELD_KEYS = ["silver", "gold", "sapphire"] as const;

/**
 * Medal for ranks 1–3, otherwise the bold rank digit.
 *
 * @param rank 1-based leaderboard rank from the backend.
 */
function RankMark({ rank }: { rank: number }) {
  if (rank === 1 || rank === 2 || rank === 3) {
    return (
      <span className="flex w-8 justify-center" aria-label={`Rank ${rank}`}>
        <RankMedal rank={rank} />
      </span>
    );
  }

  return (
    <span
      className="w-8 text-center text-base font-extrabold text-duo-green"
      aria-label={`Rank ${rank}`}
    >
      {rank}
    </span>
  );
}

/**
 * Duolingo League-style leaderboard. Rows come from `GET /api/v1/leaderboard`
 * and stay sorted by `total_xp DESC, id ASC`. Friends remain a Coming Soon card.
 */
export function LeaderboardView() {
  const [loadState, setLoadState] = useState<LeaderboardLoadState>("loading");
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);
  const learnerRevision = useUiStore((state) => state.learnerRevision);
  const currentUserRowRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetchLeaderboard()
      .then((payload) => {
        if (cancelled) {
          return;
        }
        setEntries(payload.entries);
        setErrorMessage(null);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        setEntries([]);
        setLoadState("error");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load the leaderboard.");
      });
    return () => {
      cancelled = true;
    };
  }, [learnerRevision, requestId]);

  const retryLeaderboard = useCallback(() => {
    setLoadState("loading");
    setErrorMessage(null);
    setRequestId((current) => current + 1);
  }, []);

  useEffect(() => {
    if (loadState !== "ready") {
      return;
    }
    const row = currentUserRowRef.current;
    if (!row || typeof row.scrollIntoView !== "function") {
      return;
    }
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "center",
    });
  }, [entries, loadState]);

  if (loadState === "loading") {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3" aria-busy="true">
        <span className="sr-only">Loading leaderboard</span>
        <SkeletonBlock className="h-28" />
        <SkeletonBlock className="h-16" />
        <SkeletonBlock className="h-16" />
        <SkeletonBlock className="h-16" />
      </div>
    );
  }

  if (loadState === "error") {
    return (
      <div className="mx-auto w-full max-w-xl">
        <ErrorRetry
          title="Could not load the leaderboard"
          message={errorMessage ?? "Unable to load the leaderboard."}
          onRetry={retryLeaderboard}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-5">
      <header className="sticky top-[58px] z-20 flex flex-col items-center bg-duo-surface pt-3 text-center dark:bg-duo-page lg:top-0 lg:pt-4">
        <div className="flex items-center justify-center gap-4 sm:gap-6">
          <LeagueShield className="h-[4.75rem] w-[4.5rem] shrink-0" />
          {LOCKED_SHIELD_KEYS.slice(0, LOCKED_LEAGUE_SHIELD_COUNT).map((key) => (
            <LeagueShield key={key} locked className="h-12 w-12 shrink-0" />
          ))}
        </div>
        <h1 className="mt-4 text-2xl font-extrabold text-duo-text">Bronze League</h1>
        <p className="mt-1 text-sm font-semibold text-duo-muted">{LEAGUE_HEADER_SUBTITLE}</p>
        <div className="mt-5 w-full border-b-2 border-duo-border" />
      </header>

      {entries.length === 0 ? (
        <p className="px-4 text-center text-sm font-semibold text-duo-muted">
          No learners are ranked yet.
        </p>
      ) : null}

      <ol className="flex flex-col gap-1">
        {entries.map((entry) => (
          <li
            key={entry.user_id}
            ref={entry.is_current_user ? currentUserRowRef : undefined}
            data-current-user={entry.is_current_user ? "true" : "false"}
            className={`flex items-center gap-3 rounded-2xl px-4 py-3.5 hover:bg-duo-hover ${
              entry.is_current_user ? "bg-[#F2F4F7] hover:bg-[#F2F4F7]" : ""
            }`}
          >
            <RankMark rank={entry.rank} />
            <LearnerAvatar
              displayName={entry.display_name}
              avatarColor={entry.avatar_color}
              className="h-11 w-11 text-base"
              showActiveDot={entry.is_current_user}
            />
            <div className="min-w-0 flex-1">
              <p className="truncate font-extrabold text-duo-text">{entry.display_name}</p>
            </div>
            <p className="shrink-0 text-sm font-extrabold text-duo-muted">{entry.total_xp} XP</p>
          </li>
        ))}
      </ol>

      <ComingSoonCard title="Friends" description={FRIENDS_COMING_SOON} />
    </div>
  );
}
