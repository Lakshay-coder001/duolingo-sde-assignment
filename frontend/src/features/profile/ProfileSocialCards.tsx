"use client";

import { useState } from "react";

import {
  FindFriendsIcon,
  InviteFriendsIcon,
  ProfileFriendsIllustration,
} from "@/features/profile/ProfileIcons";
import { FRIENDS_COMING_SOON, PROFILE_CONNECT_COPY } from "@/lib/constants";
import { useToastStore } from "@/store/toast-store";

type SocialTab = "following" | "followers";

/**
 * Profile-only right-rail placeholders. Tabs and friend actions toast Coming Soon
 * and never write a real social graph.
 */
export function ProfileSocialCards() {
  const [activeTab, setActiveTab] = useState<SocialTab>("following");
  const pushToast = useToastStore((state) => state.pushToast);

  return (
    <>
      <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-3">
        <div
          role="tablist"
          aria-label="Friends"
          className="grid grid-cols-2 border-b-2 border-duo-border"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "following"}
            onClick={() => setActiveTab("following")}
            className={`pb-2 text-xs font-extrabold uppercase tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue ${
              activeTab === "following"
                ? "border-b-2 border-duo-blue text-duo-blue"
                : "text-duo-muted"
            }`}
          >
            FOLLOWING
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "followers"}
            onClick={() => setActiveTab("followers")}
            className={`pb-2 text-xs font-extrabold uppercase tracking-wide focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue ${
              activeTab === "followers"
                ? "border-b-2 border-duo-blue text-duo-blue"
                : "text-duo-muted"
            }`}
          >
            FOLLOWERS
          </button>
        </div>
        <div role="tabpanel" className="px-1 pt-4 pb-2 text-center">
          <ProfileFriendsIllustration className="mx-auto aspect-[160/74] h-auto w-full" />
          <p className="mt-3 text-sm font-semibold text-duo-text">{PROFILE_CONNECT_COPY}</p>
        </div>
      </section>

      <section className="rounded-2xl border-2 border-duo-border bg-duo-surface p-3">
        <h2 className="px-1 text-lg font-extrabold text-duo-text">Add friends</h2>
        <button
          type="button"
          onClick={() => pushToast(FRIENDS_COMING_SOON, "info")}
          className="mt-2 flex w-full items-center gap-3 rounded-xl px-1 py-2 text-left hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
        >
          <FindFriendsIcon />
          <span className="flex-1 font-extrabold text-duo-text">Find friends</span>
          <span className="text-xl font-extrabold text-duo-muted" aria-hidden="true">
            ›
          </span>
        </button>
        <button
          type="button"
          onClick={() => pushToast(FRIENDS_COMING_SOON, "info")}
          className="flex w-full items-center gap-3 rounded-xl px-1 py-2 text-left hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue"
        >
          <InviteFriendsIcon />
          <span className="flex-1 font-extrabold text-duo-text">Invite friends</span>
          <span className="text-xl font-extrabold text-duo-muted" aria-hidden="true">
            ›
          </span>
        </button>
      </section>
    </>
  );
}
