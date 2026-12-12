"use client";

import { useCallback, useEffect, useState } from "react";

import { ErrorRetry } from "@/components/ui/ErrorRetry";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { DarkModeSelector } from "@/features/settings/DarkModeSelector";
import { LessonExperienceToggles } from "@/features/settings/LessonExperienceToggles";
import { ResetDemoProgressButton } from "@/features/settings/ResetDemoProgressButton";
import { SettingsGoalForm } from "@/features/settings/SettingsGoalForm";
import { SPEAKING_COMING_SOON } from "@/lib/constants";
import { fetchLearnerStats } from "@/lib/stats-api";
import { useUiStore } from "@/store/ui-store";
import type { LearnerStats } from "@/types/stats";

type SettingsLoadState = "loading" | "ready" | "error";

/**
 * Preferences screen matching Duolingo's settings column: daily goal, lesson
 * experience Coming Soon toggles, the speaking placeholder note, and the
 * authorized dark-mode selector.
 */
export function SettingsView() {
  const [loadState, setLoadState] = useState<SettingsLoadState>("loading");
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
        setErrorMessage(error instanceof Error ? error.message : "Unable to load settings.");
      });
    return () => {
      cancelled = true;
    };
  }, [learnerRevision, requestId]);

  const retrySettings = useCallback(() => {
    setLoadState("loading");
    setErrorMessage(null);
    setRequestId((current) => current + 1);
  }, []);

  if (loadState === "loading") {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col gap-3" aria-busy="true">
        <span className="sr-only">Loading settings</span>
        <SkeletonBlock className="h-48" />
        <SkeletonBlock className="h-24" />
        <SkeletonBlock className="h-24" />
      </div>
    );
  }

  if (loadState === "error" || !stats) {
    return (
      <div className="mx-auto w-full max-w-xl">
        <ErrorRetry
          title="Could not load settings"
          message={errorMessage ?? "Unable to load settings."}
          onRetry={retrySettings}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-8">
      <h1 className="text-3xl font-extrabold text-duo-muted">Preferences</h1>
      <SettingsGoalForm key={stats.daily_xp_goal} stats={stats} onUpdated={setStats} />
      <LessonExperienceToggles />
      <p className="text-sm font-semibold text-duo-muted">{SPEAKING_COMING_SOON}</p>
      <DarkModeSelector />
      <div className="lg:hidden">
        <ResetDemoProgressButton />
      </div>
    </div>
  );
}
