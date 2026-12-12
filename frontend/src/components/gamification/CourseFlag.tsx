/**
 * Original Spanish flag mark for the active seeded course.
 */
export function CourseFlag({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 24" className={className} role="img" aria-label="Spanish course flag">
      <rect width="36" height="24" rx="4" fill="#c60b1e" />
      <rect y="6" width="36" height="12" fill="#ffc400" />
    </svg>
  );
}
