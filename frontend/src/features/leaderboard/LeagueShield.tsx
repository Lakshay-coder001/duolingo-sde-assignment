"use client";

import { useId } from "react";

type LeagueShieldProps = {
  className?: string;
  locked?: boolean;
};

const BRONZE_LEAGUE_SRC = "/icons/bronze-league.png";
const SHIELD_PATH = "M18 4h36a12 12 0 0 1 12 12v26c0 18-12 32-30 32S6 60 6 42V16A12 12 0 0 1 18 4z";
const INNER_PATH = "M20 12h32a8 8 0 0 1 8 8v20c0 14-9 24-24 24S12 54 12 40V20a8 8 0 0 1 8-8z";

/**
 * Gray locked league plaque with a centered keyhole.
 */
function LockedLeagueShield({ className }: { className: string }) {
  const clipId = useId();

  return (
    <svg viewBox="0 0 72 84" className={className} aria-hidden="true" data-league-shield="locked">
      <defs>
        <clipPath id={clipId}>
          <path d={SHIELD_PATH} />
        </clipPath>
      </defs>

      <path d={SHIELD_PATH} fill="#E0E0E0" transform="translate(0 4)" />
      <path d={SHIELD_PATH} fill="#F2F2F2" />
      <path d={INNER_PATH} fill="#E5E5E5" />
      <path d="M10 8h24L16 62H8z" fill="#FFFFFF" opacity={0.7} clipPath={`url(#${clipId})`} />
      <path d="M36 28a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm-5 14h10l5 14H26z" fill="#CFCFCF" />
    </svg>
  );
}

/**
 * Mocked league plaque for the leaderboard header.
 * Unlocked Bronze uses the public bronze shield PNG. Locked plaques stay gray with a keyhole.
 */
export function LeagueShield({ className = "h-16 w-16", locked = false }: LeagueShieldProps) {
  if (locked) {
    return <LockedLeagueShield className={className} />;
  }

  return (
    // The bronze plaque is a public PNG; a plain image tag matches the other icon swaps.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={BRONZE_LEAGUE_SRC}
      alt=""
      aria-hidden="true"
      className={`${className} object-contain`}
      data-league-shield="bronze"
    />
  );
}
