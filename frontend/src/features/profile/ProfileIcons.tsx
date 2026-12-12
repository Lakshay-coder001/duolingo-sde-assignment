type ProfileIconProps = {
  className?: string;
};

/**
 * Pencil mark for the deferred profile customization control.
 */
export function ProfilePencilIcon({ className = "h-5 w-5" }: ProfileIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4.2 16.8 15.6 5.4l3 3L7.2 19.8H4.2z" fill="#1cb0f6" />
      <path
        d="M15.6 5.4 17.8 3.2a1.6 1.6 0 0 1 2.2 0l.8.8a1.6 1.6 0 0 1 0 2.2L18.6 8.4z"
        fill="#1899d6"
      />
      <path d="M4.2 19.8h3L4.2 16.8z" fill="#84d8ff" />
    </svg>
  );
}

/**
 * Bronze award used on the Completed skills statistic card.
 */
export function BronzeAwardIcon({ className = "h-8 w-8" }: ProfileIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M8 6h6l2 6H10z" fill="#c47a32" />
      <path d="M24 6h-6l-2 6h6z" fill="#a86528" />
      <circle cx="16" cy="19" r="8.4" fill="#cd7f32" />
      <circle cx="16" cy="19" r="8.4" fill="none" stroke="#a86528" strokeWidth="1.4" />
      <path
        d="M16 13.6 17.4 17h3.4l-2.7 2.1 1 3.3L16 20.6l-3.1 1.8 1-3.3L11.2 17h3.4z"
        fill="#ffe2b8"
      />
    </svg>
  );
}

/**
 * Gold bolt used on the Total XP statistic card.
 */
export function ProfileXpIcon({ className = "h-8 w-8" }: ProfileIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M18.8 3.4 8.4 17.2h6.2L13 28.6 23.8 13.6h-6.4z" fill="#ffc800" />
      <path d="M18.8 3.4 13.6 12.8h4.2L15.4 20l6.2-8.6h-4.4z" fill="#ffe27a" />
    </svg>
  );
}

/**
 * Green check used on the Lessons completed statistic card.
 */
export function LessonsCompletedIcon({ className = "h-8 w-8" }: ProfileIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect x="4" y="4" width="24" height="24" rx="8" fill="#58cc02" />
      <path
        d="M9.4 16.4 13.6 20.6 22.8 11.2"
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

type AchievementBadgeProps = ProfileIconProps & {
  kind: "wildfire" | "sage" | "scholar";
  level: number;
};

/**
 * Colorful square Level badge used by Profile achievement rows.
 */
export function AchievementLevelBadge({
  kind,
  level,
  className = "h-16 w-16",
}: AchievementBadgeProps) {
  const fill = kind === "wildfire" ? "#ff4b4b" : kind === "sage" ? "#58cc02" : "#ce82ff";
  const shade = kind === "wildfire" ? "#ea2b2b" : kind === "sage" ? "#58a700" : "#a568d6";

  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="16" fill={fill} />
      <rect x="4" y="4" width="56" height="56" rx="16" fill="none" stroke={shade} strokeWidth="3" />
      {kind === "wildfire" ? (
        <path
          d="M32 14c1 8-4 12-8 16-4 4-6 8-6 12 0 8 6 14 14 14s14-6 14-14c0-7-4-11-8-15-1 4-3 7-6 8 2-8 0-15 0-21z"
          fill="#ffc800"
        />
      ) : null}
      {kind === "sage" ? (
        <>
          <ellipse cx="32" cy="34" rx="14" ry="13" fill="#89e219" />
          <circle cx="26" cy="32" r="4.2" fill="#ffffff" />
          <circle cx="38" cy="32" r="4.2" fill="#ffffff" />
          <circle cx="26.6" cy="32.6" r="2" fill="#3c3c3c" />
          <circle cx="38.6" cy="32.6" r="2" fill="#3c3c3c" />
          <path d="M29.4 39.2h5.2L32 43z" fill="#ff9600" />
        </>
      ) : null}
      {kind === "scholar" ? (
        <>
          <path d="M18 28 32 21l14 7-14 7z" fill="#ffffff" />
          <path d="M22 32.4v8.4c0 3.4 4.4 6 10 6s10-2.6 10-6v-8.4L32 39z" fill="#f3e0ff" />
        </>
      ) : null}
      <rect x="10" y="48" width="44" height="12" rx="4" fill={shade} />
      <text
        x="32"
        y="57"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="8"
        fontWeight="800"
        fontFamily="Nunito, Segoe UI, sans-serif"
      >
        {`LEVEL ${level}`}
      </text>
    </svg>
  );
}

/**
 * Original group illustration for the deferred Following / Followers card.
 */
export function ProfileFriendsIllustration({ className = "h-28 w-full" }: ProfileIconProps) {
  return (
    <svg viewBox="0 0 280 120" className={className} role="img" aria-label="Friends illustration">
      <ellipse cx="140" cy="108" rx="92" ry="8" fill="#ddf4ff" />
      <circle cx="52" cy="48" r="16" fill="#ffc800" />
      <rect x="36" y="66" width="32" height="36" rx="12" fill="#ff86d0" />
      <circle cx="92" cy="42" r="18" fill="#1cb0f6" />
      <rect x="72" y="62" width="40" height="40" rx="14" fill="#8549ba" />
      <circle cx="140" cy="36" r="20" fill="#58cc02" />
      <rect x="116" y="58" width="48" height="44" rx="16" fill="#58a700" />
      <circle cx="188" cy="42" r="18" fill="#ff9600" />
      <rect x="168" y="62" width="40" height="40" rx="14" fill="#c47a00" />
      <circle cx="228" cy="48" r="16" fill="#ff4b4b" />
      <rect x="212" y="66" width="32" height="36" rx="12" fill="#ea2b2b" />
      <circle cx="46" cy="44" r="3" fill="#3c3c3c" />
      <circle cx="58" cy="44" r="3" fill="#3c3c3c" />
      <circle cx="86" cy="38" r="3.2" fill="#ffffff" />
      <circle cx="98" cy="38" r="3.2" fill="#ffffff" />
      <circle cx="133" cy="32" r="3.6" fill="#ffffff" />
      <circle cx="147" cy="32" r="3.6" fill="#ffffff" />
      <circle cx="182" cy="38" r="3.2" fill="#3c3c3c" />
      <circle cx="194" cy="38" r="3.2" fill="#3c3c3c" />
      <circle cx="222" cy="44" r="3" fill="#ffffff" />
      <circle cx="234" cy="44" r="3" fill="#ffffff" />
    </svg>
  );
}

/**
 * Magnifying-glass mark for the deferred Find friends row.
 */
export function FindFriendsIcon({ className = "h-8 w-8" }: ProfileIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <circle cx="14" cy="14" r="8" fill="#ddf4ff" stroke="#1cb0f6" strokeWidth="2.4" />
      <path d="M20.2 20.2 26.4 26.4" stroke="#1899d6" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Owl mark for the deferred Invite friends row.
 */
export function InviteFriendsIcon({ className = "h-8 w-8" }: ProfileIconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <ellipse cx="16" cy="18" rx="11" ry="10" fill="#58cc02" />
      <circle cx="12" cy="16.4" r="3.4" fill="#ffffff" />
      <circle cx="20" cy="16.4" r="3.4" fill="#ffffff" />
      <circle cx="12.5" cy="16.8" r="1.6" fill="#3c3c3c" />
      <circle cx="20.5" cy="16.8" r="1.6" fill="#3c3c3c" />
      <path d="M14.2 21h3.6L16 24z" fill="#ff9600" />
    </svg>
  );
}
