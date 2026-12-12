import { DARK_MODE_STORAGE_KEY } from "@/lib/constants";

export type ThemePreference = "off" | "on";

const THEME_CHANGE_EVENT = "mts-duo-theme-change";

/**
 * Inline bootstrap script that applies the stored dark-mode class before paint.
 * Light mode (`OFF`) is the default when nothing is stored.
 */
export const THEME_BOOTSTRAP_SCRIPT = `(function(){try{var stored=localStorage.getItem("${DARK_MODE_STORAGE_KEY}");if(stored==="on"){document.documentElement.classList.add("dark");}}catch(e){}})();`;

/**
 * Read the persisted dark-mode preference. Missing or invalid values stay OFF.
 */
export function readStoredThemePreference(): ThemePreference {
  if (typeof window === "undefined") {
    return "off";
  }
  try {
    return window.localStorage.getItem(DARK_MODE_STORAGE_KEY) === "on" ? "on" : "off";
  } catch {
    return "off";
  }
}

/**
 * Subscribe the dark-mode selector to same-tab and cross-tab preference changes.
 */
export function subscribeThemePreference(onStoreChange: () => void): () => void {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(THEME_CHANGE_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onStoreChange);
  };
}

/**
 * Server snapshot for the first paint. Dark mode stays OFF until the client reads storage.
 */
export function getServerThemePreference(): ThemePreference {
  return "off";
}

/**
 * Persist and apply the dark-mode preference on `<html>`.
 *
 * @param preference `on` enables `.dark`; `off` restores the light baseline.
 */
export function applyThemePreference(preference: ThemePreference): void {
  const root = document.documentElement;
  if (preference === "on") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }
  try {
    window.localStorage.setItem(DARK_MODE_STORAGE_KEY, preference);
  } catch {
    // Ignore storage failures; the in-memory class still updates for this session.
  }
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}
