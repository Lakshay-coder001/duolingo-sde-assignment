import { SKILL_RING_HEIGHT_PX, SKILL_RING_WIDTH_PX } from "@/lib/constants";

type ProgressRingProps = {
  completedLessons: number;
  totalLessons: number;
  tone: "green" | "gold" | "locked";
};

const RING_STROKE = {
  green: "#58cc02",
  gold: "#ffc800",
  locked: "#e5e5e5",
} as const;

const RING_TRACK = {
  green: "#d7ffb8",
  gold: "#fff4c2",
  locked: "#f0f0f0",
} as const;

const RING_RADIUS = 42;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/**
 * Circular SVG progress ring around the current path node.
 * The ratio stays `completed / total`.
 */
export function ProgressRing({ completedLessons, totalLessons, tone }: ProgressRingProps) {
  const ratio = totalLessons > 0 ? Math.min(1, completedLessons / totalLessons) : 0;
  const dashOffset = RING_CIRCUMFERENCE * (1 - ratio);

  return (
    <svg
      width={SKILL_RING_WIDTH_PX}
      height={SKILL_RING_HEIGHT_PX}
      viewBox="0 0 92 92"
      className="absolute inset-0"
      aria-hidden="true"
    >
      <circle
        cx="46"
        cy="46"
        r={RING_RADIUS}
        fill="none"
        stroke={RING_TRACK[tone]}
        strokeWidth="6"
      />
      <circle
        cx="46"
        cy="46"
        r={RING_RADIUS}
        fill="none"
        stroke={RING_STROKE[tone]}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 46 46)"
      />
    </svg>
  );
}
