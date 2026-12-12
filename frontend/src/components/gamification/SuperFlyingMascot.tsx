"use client";

import { motion, useReducedMotion } from "framer-motion";

type SuperFlyingMascotProps = {
  className?: string;
};

const FLOAT_OFFSET_PX = -5;
const FLOAT_DURATION_S = 2.8;
const FACE_MASK = "#E9D5FF";
const BEAK_GOLD = "#FFC800";
const PUPIL = "#312E81";

/**
 * Four-point sparkle used beside the Super owl.
 *
 * @param cx Horizontal center.
 * @param cy Vertical center.
 * @param size Half-width of the sparkle.
 * @param fill Sparkle color.
 */
function Sparkle({ cx, cy, size, fill }: { cx: number; cy: number; size: number; fill: string }) {
  const path = `M${cx} ${cy - size} L${cx + size * 0.28} ${cy - size * 0.28} L${cx + size} ${cy} L${cx + size * 0.28} ${cy + size * 0.28} L${cx} ${cy + size} L${cx - size * 0.28} ${cy + size * 0.28} L${cx - size} ${cy} L${cx - size * 0.28} ${cy - size * 0.28} Z`;
  return <path d={path} fill={fill} />;
}

/**
 * Symmetrical purple flying owl for the Super card.
 * The rounded head, mask, and eyes follow the clean Duo owl style.
 * Reduced motion leaves the float still.
 */
export function SuperFlyingMascot({ className = "h-16 w-16" }: SuperFlyingMascotProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      animate={prefersReducedMotion ? undefined : { y: [0, FLOAT_OFFSET_PX, 0] }}
      transition={
        prefersReducedMotion
          ? undefined
          : { duration: FLOAT_DURATION_S, repeat: Infinity, ease: "easeInOut" }
      }
    >
      <svg
        viewBox="0 0 200 180"
        className="h-full w-full overflow-visible"
        role="img"
        aria-label="Super flying mascot"
      >
        <defs>
          <linearGradient
            id="super-flying-owl-fill"
            x1="100"
            y1="18"
            x2="100"
            y2="148"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#A855F7" />
            <stop offset="52%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#4338CA" />
          </linearGradient>
        </defs>

        <Sparkle cx={28} cy={34} size={7} fill={BEAK_GOLD} />
        <Sparkle cx={174} cy={42} size={6} fill="#F5D0FE" />
        <Sparkle cx={168} cy={112} size={5} fill={BEAK_GOLD} />

        <ellipse cx={84} cy={156} rx={11} ry={7} fill={BEAK_GOLD} />
        <ellipse cx={116} cy={156} rx={11} ry={7} fill="#D946EF" />

        <path
          d="M74 86c-18-4-36-18-48-32-6-8-14-4-12 6 4 16 18 34 40 46 8-6 14-12 20-20z"
          fill="url(#super-flying-owl-fill)"
        />
        <path
          d="M126 86c18-4 36-18 48-32 6-8 14-4 12 6-4 16-18 34-40 46-8-6-14-12-20-20z"
          fill="url(#super-flying-owl-fill)"
        />

        <path
          d="M100 36c-8-16-22-18-28-6 4 2 8 8 10 14-12 4-20 16-20 32 0 28 16 50 38 54 22-4 38-26 38-54 0-16-8-28-20-32 2-6 6-12 10-14-6-12-20-10-28 6z"
          fill="url(#super-flying-owl-fill)"
        />

        <path
          d="M100 62c-18 0-32 12-32 28 0 16 12 26 24 26 4-6 6-10 8-14 2 4 4 8 8 14 12 0 24-10 24-26 0-16-14-28-32-28z"
          fill={FACE_MASK}
        />

        <circle cx="84" cy="86" r="14" fill="#FFFFFF" />
        <circle cx="116" cy="86" r="14" fill="#FFFFFF" />
        <circle cx="86" cy="88" r="7" fill={PUPIL} />
        <circle cx="118" cy="88" r="7" fill={PUPIL} />
        <circle cx="89" cy="84" r="2.6" fill="#FFFFFF" />
        <circle cx="121" cy="84" r="2.6" fill="#FFFFFF" />

        <path d="M100 96c-5 0-8 4-7 8 1 4 4 7 7 7s6-3 7-7c1-4-2-8-7-8z" fill={BEAK_GOLD} />
        <ellipse cx="100" cy="99" rx="2.4" ry="1.4" fill="#FFE58A" />
      </svg>
    </motion.div>
  );
}
