const MEDAL_TONES: Record<1 | 2 | 3, { ribbon: string; shade: string; text: string }> = {
  1: { ribbon: "#ffc800", shade: "#e5a100", text: "#8a6400" },
  2: { ribbon: "#c5cad1", shade: "#8d939c", text: "#5c636c" },
  3: { ribbon: "#d4894a", shade: "#b56b28", text: "#7a4514" },
};

type RankMedalProps = {
  rank: 1 | 2 | 3;
  className?: string;
};

/**
 * Gold, silver, or bronze ribbon-medal SVG for leaderboard ranks 1–3.
 */
export function RankMedal({ rank, className = "h-9 w-7" }: RankMedalProps) {
  const tone = MEDAL_TONES[rank];

  return (
    <svg viewBox="0 0 28 36" className={className} aria-hidden="true" data-rank-medal={rank}>
      <path d="M6 2h16v22l-8 8-8-8z" fill={tone.ribbon} />
      <path d="M8 4h12v18l-6 6-6-6z" fill={tone.shade} opacity="0.28" />
      <path d="M6 2h16v4H6z" fill={tone.shade} />
      <text
        x="14"
        y="18"
        textAnchor="middle"
        fill={tone.text}
        fontSize="11"
        fontWeight="800"
        fontFamily="Nunito, sans-serif"
      >
        {rank}
      </text>
    </svg>
  );
}
