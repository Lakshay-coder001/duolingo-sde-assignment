"use client";

import Link from "next/link";

import {
  CHOOSE_PLAN_COMING_SOON,
  HELP_CENTER_COMING_SOON,
  MULTIPLE_LANGUAGES_COMING_SOON,
  NOTIFICATIONS_COMING_SOON,
  PRIVACY_COMING_SOON,
  SCHOOLS_COMING_SOON,
  SOCIAL_ACCOUNTS_COMING_SOON,
} from "@/lib/constants";
import { useToastStore } from "@/store/toast-store";

const ACCOUNT_ROWS = [
  { label: "Preferences", href: "/settings" },
  { label: "Profile", href: "/profile" },
  { label: "Notifications", toast: NOTIFICATIONS_COMING_SOON },
  { label: "Courses", toast: MULTIPLE_LANGUAGES_COMING_SOON },
  { label: "Duolingo for Schools", toast: SCHOOLS_COMING_SOON },
  { label: "Social accounts", toast: SOCIAL_ACCOUNTS_COMING_SOON },
  { label: "Privacy settings", toast: PRIVACY_COMING_SOON },
] as const;

/**
 * Settings-only right-rail cards matching Duolingo's Account / Subscription / Support layout.
 */
export function SettingsSidebarCards() {
  const pushToast = useToastStore((state) => state.pushToast);

  return (
    <>
      <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-4">
        <h2 className="text-lg font-extrabold text-duo-muted">Account</h2>
        <div className="mt-2 flex flex-col">
          {ACCOUNT_ROWS.map((row) => {
            const className =
              "rounded-lg px-1 py-2 text-left text-sm font-bold text-duo-text hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue";
            if ("href" in row) {
              return (
                <Link key={row.label} href={row.href} className={className}>
                  {row.label}
                </Link>
              );
            }
            return (
              <button
                key={row.label}
                type="button"
                className={className}
                onClick={() => pushToast(row.toast, "info")}
              >
                {row.label}
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-4">
        <h2 className="text-lg font-extrabold text-duo-muted">Subscription</h2>
        <button
          type="button"
          className="mt-2 rounded-lg px-1 py-2 text-left text-sm font-bold text-duo-text hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
          onClick={() => pushToast(CHOOSE_PLAN_COMING_SOON, "info")}
        >
          Choose a plan
        </button>
      </section>

      <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-4">
        <h2 className="text-lg font-extrabold text-duo-muted">Support</h2>
        <button
          type="button"
          className="mt-2 rounded-lg px-1 py-2 text-left text-sm font-bold text-duo-text hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
          onClick={() => pushToast(HELP_CENTER_COMING_SOON, "info")}
        >
          Help Center
        </button>
      </section>
    </>
  );
}
