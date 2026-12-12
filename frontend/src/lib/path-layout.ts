import { PATH_SINE_AMPLITUDE_PX } from "@/lib/constants";

const FULL_TURN_RADIANS = Math.PI * 2;
const SKILLS_PER_SINE_CYCLE = 4;

/**
 * Return the horizontal offset for a staggered Duolingo-style skill node.
 * The path follows a sine wave so nodes alternate left and right of center.
 */
export function skillPathOffsetPx(skillIndex: number): number {
  const angle = (skillIndex / SKILLS_PER_SINE_CYCLE) * FULL_TURN_RADIANS;
  return Math.round(Math.sin(angle) * PATH_SINE_AMPLITUDE_PX);
}

/**
 * Compute the next lesson number shown in a skill popover (`Lesson X of Y`).
 */
export function nextLessonNumber(completedLessons: number, totalLessons: number): number {
  if (totalLessons <= 0) {
    return 0;
  }
  return Math.min(completedLessons + 1, totalLessons);
}
