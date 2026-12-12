"use client";

import { motion, useReducedMotion } from "framer-motion";

type DuoMascotProps = {
  className?: string;
  locked?: boolean;
};

const DUO_OWL_SRC = "/mascots/duo-owl.png";
const FLOAT_OFFSET_PX = -6;
const FLOAT_DURATION_S = 2.6;

/**
 * Combine the caller class with the locked grayscale treatment.
 *
 * @param className Caller sizing and placement classes.
 * @param locked When true, the reached-unit color is removed.
 */
function mascotClassName(className: string, locked: boolean): string {
  return locked
    ? `${className} object-contain grayscale opacity-75 dark:opacity-60`.trim()
    : `${className} object-contain`.trim();
}

/**
 * Owl mascot used beside the learning path and lesson celebrations.
 * The image fills a transform-only float wrapper. Reduced motion leaves the owl still.
 */
export function DuoMascot({ className = "", locked = false }: DuoMascotProps) {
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
        src={DUO_OWL_SRC}
        alt="Learning mascot"
        className={mascotClassName("h-full w-full", locked)}
        data-locked={locked ? "true" : "false"}
      />
    </motion.div>
  );
}
