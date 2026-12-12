import { SkeletonBlock } from "@/components/ui/SkeletonBlock";
import { SKELETON_SKILL_COUNT } from "@/lib/constants";

/**
 * Loading skeleton for unit banners and staggered skill nodes.
 */
export function PathSkeleton() {
  return (
    <div
      className="mx-auto flex w-full max-w-xl flex-col gap-8"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="sr-only">Loading learning path</span>
      <SkeletonBlock className="h-20" />
      {Array.from({ length: SKELETON_SKILL_COUNT }, (_, index) => (
        <div key={index} className="flex justify-center">
          <SkeletonBlock className="h-[92px] w-[92px] rounded-full" />
        </div>
      ))}
    </div>
  );
}
