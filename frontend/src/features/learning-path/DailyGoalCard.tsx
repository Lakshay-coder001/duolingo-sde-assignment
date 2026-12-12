"use client";

import { useCallback, useEffect, useState } from "react";

import { ErrorRetry } from "@/components/ui/ErrorRetry";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { DailyGoalEditor } from "@/features/learning-path/DailyGoalEditor";
import { fetchLearnerStats } from "@/lib/stats-api";
import { useUiStore } from "@/store/ui-store";
import type { LearnerStats } from "@/types/stats";

type DailyGoalLoadState = "loading" | "ready" | "error";

/**
 * Compact Daily XP Goal card shown on tablet and mobile, where the right rail is hidden.
 * Values come from `/me/stats` and stay synced through the shared learner revision.
 */
export function DailyGoalCard() {
  const [loadState, setLoadState] = useState<DailyGoalLoadState>("loading");
  const [stats, setStats] = useState<LearnerStats | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);
  const learnerRevision = useUiStore((state) => state.learnerRevision);

  useEffect(() => {
    let cancelled = false;
    fetchLearnerStats()
      .then((payload) => {
        if (cancelled) {
          return;
        }
        setStats(payload);
        setErrorMessage(null);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        setStats(null);
        setLoadState("error");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load the daily goal.");
      });
    return () => {
      cancelled = true;
    };
  }, [learnerRevision, requestId]);

  const retryDailyGoal = useCallback(() => {
    setLoadState("loading");
    setErrorMessage(null);
    setRequestId((current) => current + 1);
  }, []);

  if (loadState === "loading") {
    return (
      <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-4 lg:hidden">
        <SkeletonBlock className="h-16" />
      </section>
    );
  }

  if (loadState === "error" || !stats) {
    return (
      <section className="lg:hidden">
        <ErrorRetry
          title="Could not load the daily goal"
          message={errorMessage ?? "Unable to load the daily goal."}
          onRetry={retryDailyGoal}
        />
      </section>
    );
  }

  return (
    <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-4 lg:hidden">
      <DailyGoalEditor stats={stats} onUpdated={setStats} />
    </section>
  );
}
