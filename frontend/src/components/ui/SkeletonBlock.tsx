type SkeletonBlockProps = {
  className?: string;
};

/**
 * Pulsing placeholder block used while path and stats data load.
 */
export function SkeletonBlock({ className = "" }: SkeletonBlockProps) {
  return (
    <div aria-hidden="true" className={`animate-pulse rounded-2xl bg-duo-locked ${className}`} />
  );
}
