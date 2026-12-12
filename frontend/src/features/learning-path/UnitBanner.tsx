"use client";

import { GuidebookIcon } from "@/components/gamification/GuidebookIcon";
import { GUIDEBOOK_COMING_SOON } from "@/lib/constants";
import { useToastStore } from "@/store/toast-store";
import type { PathUnit } from "@/types/course";

type UnitBannerProps = {
  unit: PathUnit;
};

/**
 * Colored unit header matching the Duolingo section banner, with a Guidebook
 * Coming Soon control. `LearningPath` pins a single instance and swaps its unit
 * as the learner scrolls.
 */
export function UnitBanner({ unit }: UnitBannerProps) {
  const pushToast = useToastStore((state) => state.pushToast);

  return (
    <section
      className="flex items-center justify-between gap-3 rounded-2xl px-4 py-4 text-white shadow-sm"
      style={{ backgroundColor: unit.theme_color }}
    >
      <div className="min-w-0">
        <p className="text-xs font-extrabold uppercase tracking-wide text-white/90">
          Unit {unit.order_index}
        </p>
        <h2 className="truncate text-xl font-extrabold">{unit.description || unit.title}</h2>
      </div>
      <button
        type="button"
        onClick={() => pushToast(GUIDEBOOK_COMING_SOON, "info")}
        className="inline-flex shrink-0 items-center gap-2 rounded-2xl border-b-4 border-black/20 bg-white/15 px-3 py-2 text-xs font-extrabold uppercase tracking-wide text-white hover:bg-white/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <GuidebookIcon className="h-5 w-5" />
        Guidebook
      </button>
    </section>
  );
}
