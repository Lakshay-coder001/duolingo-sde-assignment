"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Crown } from "lucide-react";
import { useCallback, useRef } from "react";

import { ProgressRing } from "@/components/gamification/ProgressRing";
import { SkillIcon } from "@/components/gamification/SkillIcon";
import { SkillPopover } from "@/features/learning-path/SkillPopover";
import { useDismissable } from "@/hooks/use-dismissable";
import {
  SKILL_NODE_HEIGHT_PX,
  SKILL_NODE_WIDTH_PX,
  SKILL_RING_HEIGHT_PX,
  SKILL_RING_WIDTH_PX,
} from "@/lib/constants";
import { skillPathOffsetPx } from "@/lib/path-layout";
import { useUiStore } from "@/store/ui-store";
import type { PathSkill } from "@/types/course";

type SkillNodeProps = {
  skill: PathSkill;
  skillIndex: number;
};

const NODE_TONE = {
  completed: "border-duo-green-shadow bg-duo-green text-white",
  available: "border-duo-green-shadow bg-duo-green text-white",
  locked: "border-duo-locked-shadow bg-duo-locked text-duo-muted",
} as const;

const COMPLETED_CHECK_STROKE_WIDTH = 3.5;

/**
 * Bold white checkmark used on completed path nodes.
 */
function CompletedCheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-9 w-9"
      fill="none"
      stroke="currentColor"
      strokeWidth={COMPLETED_CHECK_STROKE_WIDTH}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5.2 12.4 9.6 16.8 18.8 7.2" />
    </svg>
  );
}

/**
 * Circular 3D skill node with START pill, crown, and click popover.
 * The disc is equal width and height with a 7px bottom lip that depresses on hover/click.
 * Only the current available node renders the outer progress ring. Completed nodes keep
 * the green check and gold crown; locked nodes omit the ring track.
 */
export function SkillNode({ skill, skillIndex }: SkillNodeProps) {
  const prefersReducedMotion = useReducedMotion();
  const openSkillId = useUiStore((state) => state.openSkillId);
  const setOpenSkillId = useUiStore((state) => state.setOpenSkillId);
  const isOpen = openSkillId === skill.id;
  const offsetPx = skillPathOffsetPx(skillIndex);
  const nodeRef = useRef<HTMLDivElement | null>(null);

  const closePopover = useCallback(() => {
    setOpenSkillId(null);
  }, [setOpenSkillId]);

  // Dismiss against this node only, so path whitespace, banners, and sidebars close it.
  useDismissable(nodeRef, isOpen, closePopover);

  return (
    <div
      ref={isOpen ? nodeRef : undefined}
      className={`relative flex flex-col items-center ${isOpen ? "z-40" : "z-0"}`}
      style={{ transform: `translateX(${offsetPx}px)` }}
    >
      {skill.status === "available" ? (
        <motion.div
          aria-hidden="true"
          className="relative mb-3 rounded-xl border-2 border-duo-border bg-duo-elevated px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-duo-green shadow-sm"
          animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
          transition={prefersReducedMotion ? undefined : { duration: 1.4, repeat: Infinity }}
        >
          START
          <span className="absolute top-full left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-r-2 border-b-2 border-duo-border bg-duo-elevated" />
        </motion.div>
      ) : (
        <div className="mb-2 h-7" aria-hidden="true" />
      )}

      <div
        className="relative"
        style={{ width: SKILL_RING_WIDTH_PX, height: SKILL_RING_HEIGHT_PX }}
      >
        {skill.status === "available" ? (
          <ProgressRing
            completedLessons={skill.completed_lessons}
            totalLessons={skill.total_lessons}
            tone="green"
          />
        ) : null}
        <button
          type="button"
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          aria-label={`${skill.title}, ${skill.status}`}
          onClick={() => setOpenSkillId(isOpen ? null : skill.id)}
          className={`absolute top-1/2 left-1/2 flex -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-b-[7px] shadow-sm transition-[transform,border-bottom-width,filter] duration-150 ease-out hover:translate-y-[calc(-50%+2px)] hover:border-b-[5px] hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue active:translate-y-[calc(-50%+6px)] active:border-b-0 ${NODE_TONE[skill.status]}`}
          style={{ width: SKILL_NODE_WIDTH_PX, height: SKILL_NODE_HEIGHT_PX }}
        >
          {skill.status === "completed" ? (
            <CompletedCheckIcon />
          ) : (
            <SkillIcon iconKey={skill.icon_key} locked={skill.status === "locked"} />
          )}
        </button>
        {skill.status === "completed" ? (
          <span className="absolute -top-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full border-2 border-duo-gold-shadow bg-duo-gold text-duo-text">
            <Crown className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">Crown</span>
          </span>
        ) : null}
      </div>

      {isOpen ? <SkillPopover skill={skill} /> : null}
    </div>
  );
}
