"use client";

import { X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";

import { HeartStatIcon } from "@/components/layout/StatsIcons";
import { LESSON_PROGRESS_MIN_PERCENT } from "@/lib/constants";

type LessonTopBarProps = {
  progressRatio: number;
  hearts: number;
  onQuit: () => void;
};

/**
 * Distraction-free lesson header: quit, thick green progress, live hearts.
 */
export function LessonTopBar({ progressRatio, hearts, onQuit }: LessonTopBarProps) {
  const prefersReducedMotion = useReducedMotion();
  const widthPercent = Math.max(
    LESSON_PROGRESS_MIN_PERCENT,
    Math.min(100, Math.round(progressRatio * 100)),
  );

  return (
    <header className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-4">
      <button
        type="button"
        aria-label="Quit lesson"
        onClick={onQuit}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-duo-muted hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
      >
        <X className="h-7 w-7" aria-hidden="true" />
      </button>
      <div
        className="h-4 flex-1 overflow-hidden rounded-full bg-duo-locked"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progressRatio * 100)}
        aria-label="Lesson progress"
      >
        <motion.div
          className="h-full origin-left rounded-full bg-duo-green"
          initial={false}
          animate={{ scaleX: widthPercent / 100 }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.25 }}
          style={{ width: "100%" }}
        />
      </div>
      <div
        className="inline-flex items-center gap-1 font-extrabold text-duo-red"
        aria-live="polite"
      >
        <HeartStatIcon className="h-6 w-6" />
        <span>{hearts}</span>
      </div>
    </header>
  );
}
