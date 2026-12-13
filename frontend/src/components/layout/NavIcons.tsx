import { DEFAULT_LEARNER_INITIAL } from "@/lib/constants";

type NavIconProps = {
  className?: string;
};

/**
 * Render a public nav PNG at the caller's box size.
 *
 * @param src Path under `frontend/public`.
 * @param className Caller width and height classes.
 */
function NavImageIcon({ src, className }: { src: string; className: string }) {
  return (
    // Public nav artwork is a static asset; a plain image tag matches DuoMascot.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" aria-hidden="true" className={`${className} object-contain`} />
  );
}

/**
 * Yellow-and-red birdhouse mark for the Learn destination.
 */
export function LearnNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return <NavImageIcon src="/icons/nav-learn-hd.png" className={className} />;
}

/**
 * Gold shield mark for the Leaderboard destination.
 */
export function LeaderboardNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return <NavImageIcon src="/icons/nav-leaderboard-hd.png" className={className} />;
}

/**
 * Dashed circular profile badge showing the default learner initial.
 */
export function ProfileNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
      data-initial={DEFAULT_LEARNER_INITIAL}
    >
      <circle
        cx="16"
        cy="16"
        r="11"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeDasharray="4.2 3.4"
      />
      <text
        x="16"
        y="16"
        textAnchor="middle"
        dominantBaseline="central"
        fill="currentColor"
        fontSize="13"
        fontWeight="800"
        fontFamily="var(--font-nunito), Nunito, ui-sans-serif, sans-serif"
        style={{ textTransform: "none" }}
      >
        {DEFAULT_LEARNER_INITIAL}
      </text>
    </svg>
  );
}

/**
 * Purple circular gear badge for Settings.
 */
export function SettingsNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#ce82ff" />
      <circle cx="16" cy="16" r="12" fill="none" stroke="#a568d6" strokeWidth="1.4" />
      <path
        d="M16 9.2 17.3 11l2.2-.4.4 2.2 2.1.8-1 2 1 2-2.1.8-.4 2.2-2.2-.4L16 22.8l-1.3-1.8-2.2.4-.4-2.2-2.1-.8 1-2-1-2 2.1-.8.4-2.2 2.2.4z"
        fill="#ffffff"
      />
      <circle cx="16" cy="16" r="2.6" fill="#ce82ff" />
    </svg>
  );
}

/**
 * Blue dumbbell mark for the deferred Practice destination.
 */
export function PracticeNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return <NavImageIcon src="/icons/practice-hd.png" className={className} />;
}

/**
 * Gold treasure-chest mark for the deferred Quests destination.
 */
export function QuestsNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return <NavImageIcon src="/icons/nav-quests-hd.png" className={className} />;
}

/**
 * Purple ellipsis circle used by the MORE flyout trigger.
 */
export function MoreNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="13.5" fill="#CE82FF" />
      <circle cx="10.2" cy="16" r="1.7" fill="#ffffff" />
      <circle cx="16" cy="16" r="1.7" fill="#ffffff" />
      <circle cx="21.8" cy="16" r="1.7" fill="#ffffff" />
    </svg>
  );
}

/**
 * Green 12-scallop seal with a white tilted owl-head silhouette for English Test.
 */
export function EnglishTestIcon({ className = "h-7 w-7" }: NavIconProps) {
  return <NavImageIcon src="/icons/duo-eng-test-hd.png" className={className} />;
}

/**
 * Purple headphone mark for the deferred Podcast flyout row.
 */
export function PodcastNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return <NavImageIcon src="/icons/podcast-hd.png" className={className} />;
}

/**
 * Red-and-white striped storefront mark for Shop / Super.
 */
export function ShopNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return <NavImageIcon src="/icons/nav-shop-hd.png" className={className} />;
}

/**
 * Compact owl mark used when the tablet rail hides the wordmark.
 */
export function CompactOwlMark({ className = "h-9 w-9" }: NavIconProps) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <ellipse cx="18" cy="21" rx="12" ry="11" fill="#58cc02" />
      <ellipse cx="18" cy="21" rx="12" ry="11" fill="none" stroke="#58a700" strokeWidth="1.4" />
      <path d="M10 12c1.4-4 4.2-5.2 5.6-2.2-1.8.6-3.6 1.6-5.6 2.2z" fill="#58cc02" />
      <path d="M26 12c-1.4-4-4.2-5.2-5.6-2.2 1.8.6 3.6 1.6 5.6 2.2z" fill="#58cc02" />
      <circle cx="13.6" cy="19.2" r="3.6" fill="#ffffff" />
      <circle cx="22.4" cy="19.2" r="3.6" fill="#ffffff" />
      <circle cx="14.1" cy="19.6" r="1.8" fill="#3c3c3c" />
      <circle cx="22.9" cy="19.6" r="1.8" fill="#3c3c3c" />
      <circle cx="14.7" cy="19" r="0.6" fill="#ffffff" />
      <circle cx="23.5" cy="19" r="0.6" fill="#ffffff" />
      <path d="M16.2 23.4h3.6L18 26.2z" fill="#ff9600" />
    </svg>
  );
}
