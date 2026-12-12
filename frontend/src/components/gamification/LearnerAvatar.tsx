import { learnerInitial } from "@/lib/format-joined-date";

type LearnerAvatarProps = {
  displayName: string;
  avatarColor: string;
  className?: string;
  showActiveDot?: boolean;
};

/**
 * Colored avatar circle with the learner's display-name initial.
 * The current leaderboard learner can show a small green active dot.
 */
export function LearnerAvatar({
  displayName,
  avatarColor,
  className = "h-12 w-12 text-lg",
  showActiveDot = false,
}: LearnerAvatarProps) {
  return (
    <span className="relative inline-flex shrink-0">
      <span
        className={`inline-flex items-center justify-center rounded-full font-extrabold text-white ${className}`}
        style={{ backgroundColor: avatarColor }}
        aria-hidden="true"
      >
        {learnerInitial(displayName)}
      </span>
      {showActiveDot ? (
        <span
          className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white bg-duo-green"
          data-active-dot="true"
          aria-hidden="true"
        />
      ) : null}
    </span>
  );
}
