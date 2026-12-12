import { DEFAULT_LEARNER_INITIAL } from "@/lib/constants";

type NavIconProps = {
  className?: string;
};

/**
 * Yellow-and-red birdhouse mark for the Learn destination.
 */
export function LearnNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M4 14.5 16 5l12 9.5-2.2 1.8L16 8.6 6.2 16.3z" fill="#ff4b4b" />
      <path d="M5.4 15.6 16 7.2l10.6 8.4v1.6L16 9.4 5.4 17.2z" fill="#ff7a7a" />
      <rect x="7" y="15" width="18" height="13" rx="2" fill="#ffc800" />
      <rect
        x="7"
        y="15"
        width="18"
        height="13"
        rx="2"
        fill="none"
        stroke="#e5b400"
        strokeWidth="1.4"
      />
      <circle cx="16" cy="21.5" r="3.4" fill="#3c3c3c" />
      <rect x="14.4" y="24.6" width="3.2" height="3.4" rx="0.8" fill="#c47a00" />
    </svg>
  );
}

/**
 * Two-tone flat gold shield with a diagonal sheen for the Leaderboard destination.
 */
export function LeaderboardNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M16 3.4 26.6 7.1v8.5c0 6.3-4.2 10.9-10.6 13.2C9.6 26.5 5.4 21.9 5.4 15.6V7.1z"
        fill="#ffc800"
      />
      <path d="M16 6.2 23.8 8.8v6.6c0 4.8-3.1 8.4-7.8 10.3V6.2z" fill="#ffe27a" />
      <path d="M8.2 8.6 16 5.6l3.1 1.6-11.2 16.4-2.1-2.2z" fill="#fff4c2" opacity="0.9" />
      <path
        d="M16 3.4 26.6 7.1v8.5c0 6.3-4.2 10.9-10.6 13.2C9.6 26.5 5.4 21.9 5.4 15.6V7.1z"
        fill="none"
        stroke="#e5b400"
        strokeWidth="1.5"
      />
    </svg>
  );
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
        r="11.2"
        fill="var(--duo-page)"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeDasharray="3.2 2.4"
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
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="3.5" y="11" width="5" height="10" rx="1.6" fill="#1899d6" />
      <rect x="8.2" y="13.2" width="3.2" height="5.6" rx="1" fill="#1cb0f6" />
      <rect x="11" y="14.6" width="10" height="2.8" rx="1.2" fill="#84d8ff" />
      <rect x="20.6" y="13.2" width="3.2" height="5.6" rx="1" fill="#1cb0f6" />
      <rect x="23.5" y="11" width="5" height="10" rx="1.6" fill="#1899d6" />
    </svg>
  );
}

/**
 * Gold treasure-chest mark for the deferred Quests destination.
 */
export function QuestsNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M5 14h22v12.5c0 1.4-1.1 2.5-2.5 2.5h-17C6.1 29 5 27.9 5 26.5z" fill="#c47a00" />
      <path d="M5 14c0-5 4.4-8.5 11-8.5S27 9 27 14H5z" fill="#ffc800" />
      <rect x="5" y="13.2" width="22" height="3.2" fill="#e5b400" />
      <rect x="14.2" y="16.4" width="3.6" height="5.4" rx="1" fill="#fff4c2" />
      <circle cx="16" cy="17.6" r="1.5" fill="#c47a00" />
    </svg>
  );
}

/**
 * Purple ellipsis circle used by the MORE flyout trigger.
 */
export function MoreNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="16" cy="16" r="12" fill="#ce82ff" />
      <circle cx="10.5" cy="16" r="1.8" fill="#ffffff" />
      <circle cx="16" cy="16" r="1.8" fill="#ffffff" />
      <circle cx="21.5" cy="16" r="1.8" fill="#ffffff" />
    </svg>
  );
}

/**
 * Green 12-scallop seal with a white tilted owl-head silhouette for English Test.
 */
export function EnglishTestIcon({ className = "h-7 w-7" }: NavIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M14.57 3.99 Q16.00 2.65 17.43 3.99 Q18.86 5.33 20.77 4.88 Q22.67 4.44 23.24 6.31 Q23.81 8.19 25.69 8.76 Q27.56 9.32 27.12 11.23 Q26.67 13.14 28.01 14.57 Q29.35 16.00 28.01 17.43 Q26.67 18.86 27.12 20.77 Q27.56 22.67 25.69 23.24 Q23.81 23.81 23.24 25.69 Q22.67 27.56 20.77 27.12 Q18.86 26.67 17.43 28.01 Q16.00 29.35 14.57 28.01 Q13.14 26.67 11.23 27.12 Q9.33 27.56 8.76 25.69 Q8.19 23.81 6.31 23.24 Q4.44 22.68 4.88 20.77 Q5.33 18.86 3.99 17.43 Q2.65 16.00 3.99 14.57 Q5.33 13.14 4.88 11.23 Q4.44 9.32 6.31 8.76 Q8.19 8.19 8.76 6.31 Q9.32 4.44 11.23 4.88 Q13.14 5.33 14.57 3.99 Z"
        fill="#58cc02"
      />
      <g transform="rotate(-16 16 16.4)">
        <path
          d="M12.05 13.15 12.85 9.35 14.85 13.05c.55-.85 1.45-1.25 2.35-1.15l.85-3.55 1.55 3.45c1.35.25 2.45 1.35 2.7 2.75.15.85-.15 1.7-.75 2.3.7.55 1.05 1.4.85 2.25-.25 1.05-1.2 1.75-2.25 1.7-.55.85-1.7 1.25-2.75.9-.9-.3-1.5-1.05-1.7-1.9-1.15.05-2.15-.75-2.3-1.85-.1-.8.25-1.55.85-2.05-.7-.7-.85-1.75-.35-2.8z"
          fill="#ffffff"
        />
        <ellipse cx="12.05" cy="19.15" rx="1.55" ry="1.15" fill="#ffffff" />
        <ellipse cx="20.35" cy="20.05" rx="1.05" ry="1.35" fill="#ffffff" />
      </g>
    </svg>
  );
}

/**
 * Purple headphone mark for the deferred Podcast flyout row.
 */
export function PodcastNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path
        d="M8 17v-2a8 8 0 0 1 16 0v2"
        fill="none"
        stroke="#ce82ff"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <rect x="5.5" y="15.5" width="5.2" height="8.5" rx="2.2" fill="#a568d6" />
      <rect x="21.3" y="15.5" width="5.2" height="8.5" rx="2.2" fill="#a568d6" />
    </svg>
  );
}

/**
 * Red-and-white striped storefront mark for Shop / Super.
 */
export function ShopNavIcon({ className = "h-7 w-7" }: NavIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect
        x="5"
        y="14"
        width="22"
        height="13"
        rx="1.5"
        fill="#ffffff"
        stroke="#e5e5e5"
        strokeWidth="1.2"
      />
      <rect x="13.2" y="19" width="5.6" height="8" rx="0.8" fill="#1cb0f6" />
      <path d="M4 14h24l-1.4-6.2H5.4z" fill="#ff4b4b" />
      <path
        d="M7.2 7.8h2.4L8.8 14H6.4zM12 7.8h2.4L13.6 14h-2.4zM16.8 7.8h2.4L18.4 14H16zM21.6 7.8H24L23.2 14h-2.4z"
        fill="#ffffff"
      />
      <path
        d="M4 14c1.4 1.6 3.2 1.6 4.6 0 1.4 1.6 3.2 1.6 4.6 0 1.4 1.6 3.2 1.6 4.6 0 1.4 1.6 3.2 1.6 4.6 0 1.4 1.6 3.2 1.6 4.6 0"
        fill="none"
        stroke="#ea2b2b"
        strokeWidth="1.2"
      />
    </svg>
  );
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
