"use client";

import { useId } from "react";

type LeagueShieldProps = {
  className?: string;
  locked?: boolean;
};

const SHIELD_PATH = "M18 4h36a12 12 0 0 1 12 12v26c0 18-12 32-30 32S6 60 6 42V16A12 12 0 0 1 18 4z";
const INNER_PATH = "M20 12h32a8 8 0 0 1 8 8v20c0 14-9 24-24 24S12 54 12 40V20a8 8 0 0 1 8-8z";

/**
 * Mocked league plaque for the leaderboard header.
 * Active Bronze keeps the notched feather. Locked plaques drop the feather and show a keyhole.
 */
export function LeagueShield({ className = "h-16 w-16", locked = false }: LeagueShieldProps) {
  const clipId = useId();
  const rim = locked ? "#F2F2F2" : "#D9AD7B";
  const face = locked ? "#E5E5E5" : "#C2905B";
  const lip = locked ? "#E0E0E0" : "#C49A68";
  const sheen = locked ? "#FFFFFF" : "#F0D2A8";

  return (
    <svg
      viewBox="0 0 72 84"
      className={className}
      aria-hidden="true"
      data-league-shield={locked ? "locked" : "bronze"}
    >
      <defs>
        <clipPath id={clipId}>
          <path d={SHIELD_PATH} />
        </clipPath>
      </defs>

      <path d={SHIELD_PATH} fill={lip} transform="translate(0 4)" />
      <path d={SHIELD_PATH} fill={rim} />
      <path d={INNER_PATH} fill={face} />
      <path
        d="M10 8h24L16 62H8z"
        fill={sheen}
        opacity={locked ? 0.7 : 0.38}
        clipPath={`url(#${clipId})`}
      />

      {locked ? (
        <path d="M36 28a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm-5 14h10l5 14H26z" fill="#CFCFCF" />
      ) : (
        <>
          <path d="M27 54c9-18 19-29 30-37 0 11-7 22-16 32-6 8-12 11-14 5z" fill="#8A5728" />
          <path d="M45 26l5 4-6 3z" fill={face} />
          <path d="M38 34l5 4-6 3z" fill={face} />
        </>
      )}
    </svg>
  );
}
