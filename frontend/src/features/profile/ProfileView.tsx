"use client";

import { useCallback, useEffect, useState } from "react";

import { CourseFlag } from "@/components/gamification/CourseFlag";
import { FlameStatIcon } from "@/components/layout/StatsIcons";
import { ErrorRetry } from "@/components/ui/ErrorRetry";
import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import {
  AchievementLevelBadge,
  BronzeAwardIcon,
  LessonsCompletedIcon,
  ProfilePencilIcon,
  ProfileXpIcon,
} from "@/features/profile/ProfileIcons";
import {
  FRIENDS_COMING_SOON,
  FULL_BADGES_COMING_SOON,
  PROFILE_CUSTOMIZATION_COMING_SOON,
} from "@/lib/constants";
import { formatJoinedDate } from "@/lib/format-joined-date";
import { achievementProgressPercent, buildProfileAchievements } from "@/lib/profile-achievements";
import { fetchProfile } from "@/lib/profile-api";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import type { ProfileResponse } from "@/types/profile";

type ProfileLoadState = "loading" | "ready" | "error";

const STAT_CARD_CLASS =
  "flex items-center gap-3 rounded-2xl border-2 border-duo-border bg-duo-surface px-3 py-2.5";

/**
 * Duolingo-style Profile screen. Identity, stats, and achievements come from
 * `GET /api/v1/profile`. Social counts and customization stay Coming Soon.
 */
export function ProfileView() {
  const [loadState, setLoadState] = useState<ProfileLoadState>("loading");
  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);
  const learnerRevision = useUiStore((state) => state.learnerRevision);
  const pushToast = useToastStore((state) => state.pushToast);

  useEffect(() => {
    let cancelled = false;
    fetchProfile()
      .then((payload) => {
        if (cancelled) {
          return;
        }
        setProfile(payload);
        setErrorMessage(null);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        setProfile(null);
        setLoadState("error");
        setErrorMessage(error instanceof Error ? error.message : "Unable to load the profile.");
      });
    return () => {
      cancelled = true;
    };
  }, [learnerRevision, requestId]);

  const retryProfile = useCallback(() => {
    setLoadState("loading");
    setErrorMessage(null);
    setRequestId((current) => current + 1);
  }, []);

  if (loadState === "loading") {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4" aria-busy="true">
        <span className="sr-only">Loading profile</span>
        <SkeletonBlock className="h-44" />
        <SkeletonBlock className="h-24" />
        <div className="grid grid-cols-2 gap-3">
          <SkeletonBlock className="h-16" />
          <SkeletonBlock className="h-16" />
          <SkeletonBlock className="h-16" />
          <SkeletonBlock className="h-16" />
        </div>
      </div>
    );
  }

  if (loadState === "error" || !profile) {
    return (
      <div className="mx-auto w-full max-w-xl">
        <ErrorRetry
          title="Could not load the profile"
          message={errorMessage ?? "Unable to load the profile."}
          onRetry={retryProfile}
        />
      </div>
    );
  }

  const achievements = buildProfileAchievements(profile);

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <section className="relative h-44 rounded-2xl bg-[#DDF4FF]">
        <button
          type="button"
          aria-label="Edit profile"
          onClick={() => pushToast(PROFILE_CUSTOMIZATION_COMING_SOON, "info")}
          className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-duo-border bg-duo-surface hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue active:translate-y-[1px]"
        >
          <ProfilePencilIcon />
        </button>
        <div className="flex h-full items-center justify-center">
          <span
            className="flex h-24 w-24 items-center justify-center rounded-full border-[3px] border-dashed border-[#84D8FF] bg-[#B8ECFF] text-4xl font-extrabold text-[#1CB0F6]"
            aria-hidden="true"
          >
            +
          </span>
        </div>
      </section>

      <section className="border-b-2 border-duo-border pb-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="truncate text-2xl font-extrabold text-duo-text">
              {profile.user.display_name}
            </h1>
            <p className="mt-0.5 text-sm font-semibold text-duo-muted">@{profile.user.username}</p>
            <p className="mt-2 text-sm font-semibold text-duo-muted">
              {formatJoinedDate(profile.user.created_at)}
            </p>
            <p className="mt-2 flex flex-wrap items-center gap-4 text-sm font-extrabold text-[#1CB0F6]">
              <button
                type="button"
                onClick={() => pushToast(FRIENDS_COMING_SOON, "info")}
                className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
              >
                0 Following
              </button>
              <button
                type="button"
                onClick={() => pushToast(FRIENDS_COMING_SOON, "info")}
                className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
              >
                0 Followers
              </button>
            </p>
          </div>
          <CourseFlag className="mt-1 h-8 w-12 shrink-0" />
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-extrabold text-duo-text">Statistics</h2>
        <div className="grid grid-cols-2 gap-3">
          <article className={STAT_CARD_CLASS}>
            <FlameStatIcon className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <p className="text-lg font-extrabold text-duo-text">{profile.stats.current_streak}</p>
              <p className="text-sm font-semibold text-duo-muted">Day streak</p>
            </div>
          </article>
          <article className={STAT_CARD_CLASS}>
            <ProfileXpIcon className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <p className="text-lg font-extrabold text-duo-text">{profile.stats.total_xp}</p>
              <p className="text-sm font-semibold text-duo-muted">Total XP</p>
            </div>
          </article>
          <article className={STAT_CARD_CLASS}>
            <BronzeAwardIcon className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <p className="text-lg font-extrabold text-duo-text">
                {profile.completed_skills_count}
              </p>
              <p className="text-sm font-semibold text-duo-muted">Completed skills</p>
            </div>
          </article>
          <article className={STAT_CARD_CLASS}>
            <LessonsCompletedIcon className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <p className="text-lg font-extrabold text-duo-text">
                {profile.total_lessons_completed}
              </p>
              <p className="text-sm font-semibold text-duo-muted">Lessons completed</p>
            </div>
          </article>
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-xl font-extrabold text-duo-text">Achievements</h2>
          <button
            type="button"
            onClick={() => pushToast(FULL_BADGES_COMING_SOON, "info")}
            className="text-xs font-extrabold uppercase tracking-wide text-duo-blue hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
          >
            VIEW ALL
          </button>
        </div>
        <ul className="divide-y-2 divide-duo-border overflow-hidden rounded-2xl border-2 border-duo-border bg-duo-surface">
          {achievements.map((achievement) => {
            const progressPercent = achievementProgressPercent(
              achievement.current,
              achievement.target,
            );
            return (
              <li key={achievement.id} className="flex items-start gap-3 p-4">
                <AchievementLevelBadge
                  kind={achievement.id}
                  level={achievement.level}
                  className="h-16 w-16 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="font-extrabold text-duo-text">{achievement.title}</p>
                    <p className="shrink-0 text-sm font-extrabold text-duo-muted">
                      {achievement.current}/{achievement.target}
                    </p>
                  </div>
                  <div
                    className="mt-2 h-2.5 overflow-hidden rounded-full bg-[#E5E5E5]"
                    role="progressbar"
                    aria-label={`${achievement.title} progress`}
                    aria-valuemin={0}
                    aria-valuemax={achievement.target}
                    aria-valuenow={Math.min(achievement.current, achievement.target)}
                  >
                    <div
                      className="h-full rounded-full bg-[#FFC800]"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                  <p className="mt-2 text-sm font-semibold text-duo-muted">
                    {achievement.subtitle}
                  </p>
                </div>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-sm font-semibold text-duo-muted">{FULL_BADGES_COMING_SOON}</p>
      </section>
    </div>
  );
}
