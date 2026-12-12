"use client";

import Link from "next/link";

import { TactileButton } from "@/components/ui/TactileButton";
import { FIRST_COMPLETION_XP, LOCKED_SKILL_EXPLANATION, REPLAY_XP_REWARD } from "@/lib/constants";
import { nextLessonNumber } from "@/lib/path-layout";
import { useUiStore } from "@/store/ui-store";
import type { PathSkill } from "@/types/course";

type SkillPopoverProps = {
  skill: PathSkill;
};

const ACTION_LINK_CLASS =
  "mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-2xl border-b-4 px-4 text-sm font-extrabold uppercase tracking-wide text-white transition-transform hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue active:translate-y-0.5 active:border-b-0";

const HEADER_TONE = {
  completed: "bg-duo-gold text-duo-text",
  available: "bg-duo-green text-white",
  locked: "bg-duo-locked text-duo-muted",
} as const;

const ACTION_TONE = {
  completed: "border-duo-gold-shadow bg-duo-gold text-duo-text",
  available: "border-duo-green-shadow bg-duo-green text-white",
} as const;

/**
 * Duolingo-style skill popover. Available/completed skills link to the next
 * lesson; locked skills only show the unlock explanation.
 */
export function SkillPopover({ skill }: SkillPopoverProps) {
  const headerTone = HEADER_TONE[skill.status];
  const setOpenSkillId = useUiStore((state) => state.setOpenSkillId);

  if (skill.status === "locked") {
    return (
      <div
        role="dialog"
        aria-label={`${skill.title} locked`}
        className="absolute top-[116px] left-1/2 z-50 w-64 -translate-x-1/2 overflow-visible rounded-2xl border-2 border-duo-border bg-duo-elevated shadow-md"
      >
        <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-t-2 border-l-2 border-duo-border bg-duo-locked" />
        <div className={`rounded-t-[14px] px-4 py-3 text-center ${headerTone}`}>
          <p className="font-extrabold">{skill.title}</p>
        </div>
        <p className="px-4 py-3 text-center text-sm font-semibold text-duo-muted">
          {LOCKED_SKILL_EXPLANATION}
        </p>
      </div>
    );
  }

  const isCompleted = skill.status === "completed";
  const lessonNumber = isCompleted
    ? skill.total_lessons
    : nextLessonNumber(skill.completed_lessons, skill.total_lessons);
  const actionLabel = isCompleted
    ? `PRACTICE +${REPLAY_XP_REWARD} XP`
    : `START +${FIRST_COMPLETION_XP} XP`;
  const href = skill.next_lesson_id ? `/lesson/${skill.next_lesson_id}` : null;
  const actionTone = isCompleted ? ACTION_TONE.completed : ACTION_TONE.available;

  return (
    <div
      role="dialog"
      aria-label={`${skill.title} lessons`}
      className="absolute top-[116px] left-1/2 z-50 w-64 -translate-x-1/2 overflow-visible rounded-2xl border-2 border-duo-border bg-duo-elevated shadow-md"
    >
      <span
        className={`absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 border-t-2 border-l-2 border-duo-border ${
          isCompleted ? "bg-duo-gold" : "bg-duo-green"
        }`}
      />
      <div className={`rounded-t-[14px] px-4 py-3 text-center ${headerTone}`}>
        <p className="font-extrabold">{skill.title}</p>
        <p className="mt-1 text-sm font-semibold opacity-90">
          Lesson {lessonNumber} of {skill.total_lessons}
        </p>
      </div>
      <div className="px-4 pt-1 pb-4">
        {href ? (
          <Link
            href={href}
            className={`${ACTION_LINK_CLASS} ${actionTone}`}
            onClick={() => setOpenSkillId(null)}
          >
            {actionLabel}
          </Link>
        ) : (
          <TactileButton className="mt-4 w-full" disabled>
            {actionLabel}
          </TactileButton>
        )}
      </div>
    </div>
  );
}
