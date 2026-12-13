"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";

import { DuoMascot } from "@/components/gamification/DuoMascot";
import { UnitThreeTraveler, UnitTwoShopper } from "@/components/gamification/PathCharacters";
import { ErrorRetry } from "@/components/ui/ErrorRetry";
import { ScrollToTopButton } from "@/components/ui/ScrollToTopButton";
import { DailyGoalCard } from "@/features/learning-path/DailyGoalCard";
import { PathSkeleton } from "@/features/learning-path/PathSkeleton";
import { SkillNode } from "@/features/learning-path/SkillNode";
import { UnitBanner } from "@/features/learning-path/UnitBanner";
import { fetchActiveCoursePath } from "@/lib/course-api";
import { PATH_FADE_DURATION_S, PATH_FADE_OFFSET_PX } from "@/lib/constants";
import { useUiStore } from "@/store/ui-store";
import type { CoursePathResponse, PathUnit } from "@/types/course";

type PathLoadState = "loading" | "ready" | "error";

/** Viewport offset at which a unit section becomes the active sticky banner. */
export const UNIT_BANNER_ACTIVATE_TOP_PX = 160;

/**
 * Pick the latest unit whose section top has crossed the sticky-header threshold.
 * JSDOM reports zero-size rects, so tests fall back to Unit 1.
 */
export function resolveActiveUnitIndex(
  sections: Array<HTMLElement | null>,
  thresholdPx: number = UNIT_BANNER_ACTIVATE_TOP_PX,
): number {
  let activeIndex = 0;
  let hasLayout = false;

  sections.forEach((section, index) => {
    if (!section) {
      return;
    }
    const rect = section.getBoundingClientRect();
    if (rect.height > 0) {
      hasLayout = true;
    }
    if (rect.top <= thresholdPx) {
      activeIndex = index;
    }
  });

  return hasLayout ? activeIndex : 0;
}

type UnitDividerProps = {
  unit: PathUnit;
};

/**
 * Duolingo-style divider that marks the start of units after the first.
 */
function UnitDivider({ unit }: UnitDividerProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-[2px] flex-1 bg-duo-border" />
      <p className="shrink-0 text-center text-sm font-extrabold uppercase tracking-wide text-duo-muted">
        {unit.description || unit.title}
      </p>
      <div className="h-[2px] flex-1 bg-duo-border" />
    </div>
  );
}

/**
 * Render the staggered learning path from the Stage 3 course-path API.
 * One sticky unit banner stays pinned and updates as later unit sections scroll in.
 * A transient Zustand cache lets `/learn` fade the last path back in on route return
 * while a fresh API refresh still replaces the cached nodes.
 */
export function LearningPath() {
  const prefersReducedMotion = useReducedMotion();
  const cachedCoursePath = useUiStore((state) => state.cachedCoursePath);
  const setCachedCoursePath = useUiStore((state) => state.setCachedCoursePath);
  const [loadState, setLoadState] = useState<PathLoadState>(cachedCoursePath ? "ready" : "loading");
  const [path, setPath] = useState<CoursePathResponse | null>(cachedCoursePath);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [requestId, setRequestId] = useState(0);
  const [activeUnitIndex, setActiveUnitIndex] = useState(0);
  const unitSectionRefs = useRef<Array<HTMLElement | null>>([]);
  const learnerRevision = useUiStore((state) => state.learnerRevision);
  const bumpLearnerRevision = useUiStore((state) => state.bumpLearnerRevision);

  useEffect(() => {
    let cancelled = false;
    fetchActiveCoursePath()
      .then((payload) => {
        if (cancelled) {
          return;
        }
        setPath(payload);
        setCachedCoursePath(payload);
        setErrorMessage(null);
        setActiveUnitIndex(0);
        setLoadState("ready");
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        if (path) {
          setLoadState("ready");
          setErrorMessage(
            error instanceof Error ? error.message : "Unable to refresh the learning path.",
          );
          return;
        }
        setPath(null);
        setLoadState("error");
        setErrorMessage(
          error instanceof Error ? error.message : "Unable to load the learning path.",
        );
      });
    return () => {
      cancelled = true;
    };
    // `path` is intentionally omitted: a failed refresh should keep the last visible path.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [learnerRevision, requestId, setCachedCoursePath]);

  useEffect(() => {
    const refreshLearnerSurfaces = () => {
      bumpLearnerRevision();
    };
    window.addEventListener("focus", refreshLearnerSurfaces);
    window.addEventListener("pageshow", refreshLearnerSurfaces);
    return () => {
      window.removeEventListener("focus", refreshLearnerSurfaces);
      window.removeEventListener("pageshow", refreshLearnerSurfaces);
    };
  }, [bumpLearnerRevision]);

  const retryPath = useCallback(() => {
    setLoadState("loading");
    setErrorMessage(null);
    setRequestId((current) => current + 1);
  }, []);

  const updateActiveUnit = useCallback(() => {
    setActiveUnitIndex(resolveActiveUnitIndex(unitSectionRefs.current));
  }, []);

  useEffect(() => {
    if (loadState !== "ready" || !path) {
      return;
    }
    updateActiveUnit();
    window.addEventListener("scroll", updateActiveUnit, { passive: true });
    window.addEventListener("resize", updateActiveUnit);
    return () => {
      window.removeEventListener("scroll", updateActiveUnit);
      window.removeEventListener("resize", updateActiveUnit);
    };
  }, [loadState, path, updateActiveUnit]);

  if (loadState === "loading") {
    return <PathSkeleton />;
  }

  if (loadState === "error" || !path) {
    return (
      <ErrorRetry
        title="Could not load the learning path"
        message={errorMessage ?? "Unable to load the learning path."}
        onRetry={retryPath}
      />
    );
  }

  if (path.units.length === 0) {
    return (
      <ErrorRetry
        title="No skills available"
        message="This course does not have a learning path yet."
        onRetry={retryPath}
        retryLabel="Reload path"
      />
    );
  }

  const skillIndexes = new Map<number, number>();
  path.units.forEach((unit) => {
    unit.skills.forEach((skill) => {
      skillIndexes.set(skill.id, skillIndexes.size);
    });
  });

  const activeUnit = path.units[activeUnitIndex] ?? path.units[0];

  return (
    <motion.div
      data-testid="learning-path-ready"
      className="relative mx-auto flex w-full max-w-xl flex-col gap-8 overflow-x-clip pb-96"
      initial={prefersReducedMotion ? false : { opacity: 0, y: PATH_FADE_OFFSET_PX }}
      animate={{ opacity: 1, y: 0 }}
      transition={
        prefersReducedMotion ? { duration: 0 } : { duration: PATH_FADE_DURATION_S, ease: "easeOut" }
      }
    >
      <div className="lg:hidden">
        <DailyGoalCard />
      </div>
      {errorMessage ? (
        <ErrorRetry
          title="Could not refresh the learning path"
          message={errorMessage}
          onRetry={retryPath}
        />
      ) : null}
      <ScrollToTopButton />
      {activeUnit ? (
        <div className="sticky top-[58px] z-30 bg-duo-surface pt-3 pb-2 dark:bg-duo-page lg:top-0 lg:pt-4">
          <UnitBanner unit={activeUnit} />
        </div>
      ) : null}
      {path.units.map((unit, unitIndex) => (
        <section
          key={unit.id}
          data-unit-section={unit.order_index}
          ref={(node) => {
            unitSectionRefs.current[unitIndex] = node;
          }}
          className="relative flex flex-col gap-8"
        >
          {unitIndex > 0 ? <UnitDivider unit={unit} /> : null}
          <div className="relative flex flex-col items-center gap-10 py-2">
            {unit.skills.map((skill) => (
              <SkillNode
                key={skill.id}
                skill={skill}
                skillIndex={skillIndexes.get(skill.id) ?? 0}
              />
            ))}
            {unit.order_index === 1 ? (
              <DuoMascot
                locked={unit.skills.every((skill) => skill.status === "locked")}
                className="pointer-events-none absolute right-16 bottom-16 hidden h-20 w-20 sm:block lg:right-20"
              />
            ) : null}
            {unit.order_index === 2 ? (
              <UnitTwoShopper
                locked={unit.skills.every((skill) => skill.status === "locked")}
                className="pointer-events-none absolute bottom-16 left-10 hidden h-28 w-28 sm:block sm:h-32 sm:w-32 lg:left-14"
              />
            ) : null}
            {unit.order_index === 3 ? (
              <UnitThreeTraveler
                locked={unit.skills.every((skill) => skill.status === "locked")}
                className="pointer-events-none absolute right-16 bottom-16 hidden h-28 w-28 sm:block sm:h-32 sm:w-32 lg:right-20"
              />
            ) : null}
          </div>
        </section>
      ))}
    </motion.div>
  );
}
