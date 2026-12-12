"use client";

import { useState } from "react";

import { useToastStore } from "@/store/toast-store";

const EXPERIENCE_ROWS = [
  "Sound effects",
  "Animations",
  "Motivational messages",
  "Listening exercises",
] as const;

/**
 * Duolingo-style lesson-experience switches. Audio/TTS remains a locked bonus,
 * so each toggle only announces Coming Soon and stays visually on.
 */
export function LessonExperienceToggles() {
  const pushToast = useToastStore((state) => state.pushToast);
  const [enabled, setEnabled] = useState<Record<(typeof EXPERIENCE_ROWS)[number], boolean>>({
    "Sound effects": true,
    Animations: true,
    "Motivational messages": true,
    "Listening exercises": true,
  });

  return (
    <section>
      <h2 className="border-b-2 border-duo-border pb-3 text-xl font-extrabold text-duo-muted">
        Lesson experience
      </h2>
      <ul className="flex flex-col">
        {EXPERIENCE_ROWS.map((label) => {
          const isOn = enabled[label];
          return (
            <li
              key={label}
              className="flex items-center justify-between gap-4 border-b-2 border-duo-border py-4"
            >
              <span className="font-bold text-duo-text">{label}</span>
              <button
                type="button"
                role="switch"
                aria-checked={isOn}
                aria-label={label}
                onClick={() => {
                  setEnabled((current) => ({ ...current, [label]: !current[label] }));
                  pushToast(`${label} — Coming Soon`, "info");
                }}
                className={`relative h-8 w-14 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue ${
                  isOn ? "bg-duo-blue" : "bg-duo-locked"
                }`}
              >
                <span
                  className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow-sm transition-transform ${
                    isOn ? "left-7" : "left-1"
                  }`}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
