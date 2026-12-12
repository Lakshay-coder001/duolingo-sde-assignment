"use client";

import { DEFAULT_LEARNER_INITIAL, FRIENDS_COMING_SOON } from "@/lib/constants";
import { useToastStore } from "@/store/toast-store";

const STATUS_TILES = [
  { key: "sunglasses-owl", label: "Sunglasses owl" },
  { key: "confetti", label: "Confetti" },
  { key: "flex", label: "Flex" },
  { key: "eyes", label: "Eyes" },
  { key: "popcorn", label: "Popcorn" },
  { key: "flag", label: "Flag" },
  { key: "owl", label: "Owl" },
  { key: "trophy", label: "Trophy" },
  { key: "star", label: "Star" },
  { key: "sparkle", label: "Sparkle" },
  { key: "heart", label: "Heart" },
  { key: "gem", label: "Gem" },
] as const;

type StatusTileKey = (typeof STATUS_TILES)[number]["key"];

/**
 * Draw one custom status-tile illustration. Tiles are placeholders only and
 * never persist a real status or friends graph.
 */
function StatusTileIcon({ kind }: { kind: StatusTileKey }) {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
      {kind === "sunglasses-owl" ? (
        <>
          <ellipse cx="16" cy="18" rx="10" ry="9" fill="#58cc02" />
          <rect x="7" y="13" width="18" height="6" rx="2" fill="#3c3c3c" />
          <circle cx="12" cy="16" r="2.2" fill="#84d8ff" />
          <circle cx="20" cy="16" r="2.2" fill="#84d8ff" />
        </>
      ) : null}
      {kind === "confetti" ? (
        <>
          <path d="M8 22 16 8l3 3-9 13z" fill="#ffc800" />
          <circle cx="22" cy="10" r="2" fill="#ff4b4b" />
          <circle cx="24" cy="18" r="1.6" fill="#1cb0f6" />
          <circle cx="18" cy="24" r="1.5" fill="#ce82ff" />
        </>
      ) : null}
      {kind === "flex" ? (
        <path
          d="M8 20c2-7 6-10 10-10 2 0 3 1 3 3h3c1.4 0 2.4 1 2.4 2.4S25.4 18 24 18h-2v6H12c-2.4 0-4-1.6-4-4z"
          fill="#ffc800"
        />
      ) : null}
      {kind === "eyes" ? (
        <>
          <ellipse
            cx="11"
            cy="16"
            rx="5.5"
            ry="7"
            fill="#ffffff"
            stroke="#1cb0f6"
            strokeWidth="1.6"
          />
          <ellipse
            cx="21"
            cy="16"
            rx="5.5"
            ry="7"
            fill="#ffffff"
            stroke="#1cb0f6"
            strokeWidth="1.6"
          />
          <circle cx="12" cy="17" r="2.2" fill="#3c3c3c" />
          <circle cx="22" cy="17" r="2.2" fill="#3c3c3c" />
        </>
      ) : null}
      {kind === "popcorn" ? (
        <>
          <path d="M9 14h14l-1.6 12H10.6z" fill="#ff4b4b" />
          <circle cx="12" cy="12" r="3" fill="#ffe27a" />
          <circle cx="16" cy="10" r="3.2" fill="#fff4c2" />
          <circle cx="20" cy="12" r="3" fill="#ffe27a" />
        </>
      ) : null}
      {kind === "flag" ? (
        <>
          <rect x="8" y="6" width="2.4" height="20" rx="1" fill="#777777" />
          <path d="M11 7h12l-2.6 4.4L23 16H11z" fill="#1cb0f6" />
        </>
      ) : null}
      {kind === "owl" ? (
        <>
          <ellipse cx="16" cy="18" rx="10" ry="9" fill="#58cc02" />
          <circle cx="12" cy="16" r="3.2" fill="#ffffff" />
          <circle cx="20" cy="16" r="3.2" fill="#ffffff" />
          <circle cx="12.4" cy="16.4" r="1.5" fill="#3c3c3c" />
          <circle cx="20.4" cy="16.4" r="1.5" fill="#3c3c3c" />
          <path d="M14.6 20.4h2.8L16 23z" fill="#ff9600" />
        </>
      ) : null}
      {kind === "trophy" ? (
        <>
          <path d="M10 8h12v6c0 4-2.4 7-6 7s-6-3-6-7z" fill="#ffc800" />
          <path d="M10 10H7.5A3.5 3.5 0 0 0 11 14" fill="none" stroke="#e5a100" strokeWidth="1.6" />
          <path d="M22 10h2.5A3.5 3.5 0 0 1 21 14" fill="none" stroke="#e5a100" strokeWidth="1.6" />
          <rect x="14.4" y="21" width="3.2" height="4" fill="#e5a100" />
          <rect x="11" y="25" width="10" height="2.4" rx="1" fill="#c49212" />
        </>
      ) : null}
      {kind === "star" ? (
        <path
          d="M16 6.4 18.7 13h6.8l-5.5 4.1 2.1 6.7L16 20.2 9.9 23.8l2.1-6.7L6.5 13h6.8z"
          fill="#ffc800"
        />
      ) : null}
      {kind === "sparkle" ? (
        <>
          <path d="M16 5 17.6 13.2 26 16l-8.4 2.8L16 27l-1.6-8.2L6 16l8.4-2.8z" fill="#1cb0f6" />
          <path d="M24 7 24.6 9.4 27 10l-2.4.6L24 13l-.6-2.4L21 10l2.4-.6z" fill="#84d8ff" />
        </>
      ) : null}
      {kind === "heart" ? (
        <path d="M16 25s-9-5.4-9-12a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 6.6-9 12-9 12z" fill="#ff4b4b" />
      ) : null}
      {kind === "gem" ? (
        <>
          <path d="M8 12h16l-8 14z" fill="#1cb0f6" />
          <path d="M8 12 12 7h8l4 5z" fill="#84d8ff" />
        </>
      ) : null}
    </svg>
  );
}

/**
 * Leaderboard right-rail placeholder for deferred status and social features.
 * Tile clicks only toast Coming Soon and never write status to the backend.
 */
export function SetYourStatusCard() {
  const pushToast = useToastStore((state) => state.pushToast);

  return (
    <section className="rounded-2xl border-2 border-duo-border bg-duo-surface px-4 py-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-duo-text">Set your status</h2>
        <span className="text-xs font-extrabold uppercase tracking-wide text-duo-blue">
          Coming Soon
        </span>
      </div>
      <div className="relative mx-auto mt-3 mb-3 flex h-24 w-24 items-center justify-center">
        <span className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-dashed border-[#cfcfcf] text-3xl font-extrabold text-duo-muted">
          {DEFAULT_LEARNER_INITIAL}
        </span>
        <span
          className="absolute right-2 bottom-2 h-3.5 w-3.5 rounded-full border-2 border-white bg-duo-green"
          aria-hidden="true"
        />
        <span className="absolute top-0 right-0 flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-duo-border bg-duo-surface">
          <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
            <ellipse
              cx="11"
              cy="16"
              rx="5.2"
              ry="6.4"
              fill="#ffffff"
              stroke="#1cb0f6"
              strokeWidth="1.5"
            />
            <ellipse
              cx="21"
              cy="16"
              rx="5.2"
              ry="6.4"
              fill="#ffffff"
              stroke="#1cb0f6"
              strokeWidth="1.5"
            />
            <circle cx="12" cy="17" r="2" fill="#3c3c3c" />
            <circle cx="22" cy="17" r="2" fill="#3c3c3c" />
          </svg>
        </span>
      </div>
      <div className="grid grid-cols-6 gap-2">
        {STATUS_TILES.map((tile) => (
          <button
            key={tile.key}
            type="button"
            aria-label={`${tile.label} status`}
            onClick={() => pushToast(FRIENDS_COMING_SOON, "info")}
            className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-duo-border bg-duo-surface hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue active:translate-y-[1px]"
          >
            <StatusTileIcon kind={tile.key} />
          </button>
        ))}
      </div>
    </section>
  );
}
