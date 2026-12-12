"use client";

import { useSyncExternalStore } from "react";

import {
  applyThemePreference,
  getServerThemePreference,
  readStoredThemePreference,
  subscribeThemePreference,
} from "@/lib/theme";

/**
 * Appearance control. Light mode (`OFF`) is the first-load default; `ON` persists
 * in `localStorage` and toggles `.dark` on `<html>`.
 */
export function DarkModeSelector() {
  const preference = useSyncExternalStore(
    subscribeThemePreference,
    readStoredThemePreference,
    getServerThemePreference,
  );

  return (
    <section>
      <h2 className="border-b-2 border-duo-border pb-3 text-xl font-extrabold text-duo-muted">
        Appearance
      </h2>
      <label className="mt-4 block text-sm font-bold text-duo-text" htmlFor="dark-mode-select">
        Dark mode
      </label>
      <select
        id="dark-mode-select"
        value={preference}
        onChange={(event) => {
          applyThemePreference(event.target.value === "on" ? "on" : "off");
        }}
        className="mt-2 w-full rounded-xl border-2 border-duo-border bg-duo-surface px-3 py-2 font-semibold uppercase text-duo-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
      >
        <option value="off">OFF</option>
        <option value="on">ON</option>
      </select>
    </section>
  );
}
