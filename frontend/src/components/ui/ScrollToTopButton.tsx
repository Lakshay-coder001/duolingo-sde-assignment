"use client";

import { ArrowUp } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useEffect, useState } from "react";

import { SCROLL_TO_TOP_THRESHOLD_PX } from "@/lib/constants";

/**
 * Duolingo-style tactile control that appears after the learner scrolls the path.
 * Smooth scrolling is skipped when `prefers-reduced-motion` is set.
 */
export function ScrollToTopButton() {
  const prefersReducedMotion = useReducedMotion();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      setIsVisible(window.scrollY > SCROLL_TO_TOP_THRESHOLD_PX);
    };
    const frame = window.requestAnimationFrame(updateVisibility);
    window.addEventListener("scroll", updateVisibility, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", updateVisibility);
    };
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <button
      type="button"
      aria-label="Scroll to top"
      onClick={() => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }}
      className="fixed right-4 bottom-24 z-30 flex h-12 w-12 items-center justify-center rounded-2xl border-b-4 border-duo-border bg-duo-surface text-duo-blue shadow-sm transition-transform hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue active:translate-y-0.5 active:border-b-0 md:bottom-8 lg:right-[392px]"
    >
      <ArrowUp className="h-6 w-6" aria-hidden="true" />
    </button>
  );
}
