"use client";

import { motion, useReducedMotion } from "framer-motion";

type SuperFlyingMascotProps = {
  className?: string;
};

const SUPER_MASCOT_SRC = "/mascots/super-mascot.png";
const FLOAT_OFFSET_PX = -5;
const FLOAT_DURATION_S = 2.8;

/**
 * Flying Super owl for the Super card.
 * The image fills a transform-only float wrapper. Reduced motion leaves it still.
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
      {/* The assignment requires a plain image tag for the public mascot asset. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={SUPER_MASCOT_SRC}
        alt="Super flying mascot"
        className="h-full w-full object-contain"
      />
    </motion.div>
  );
}
