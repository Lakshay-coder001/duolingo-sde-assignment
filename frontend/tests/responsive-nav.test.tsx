import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AppShell } from "@/components/layout/AppShell";
import { DEFAULT_LEARNER_INITIAL } from "@/lib/constants";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import { mockApiFetch } from "./fixtures";

vi.mock("next/navigation", () => ({
  usePathname: () => "/learn",
  useRouter: () => ({ push: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  useUiStore.setState({ openSkillId: null });
  useToastStore.setState({ toasts: [] });
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Responsive navigation", () => {
  it("renders desktop Duolingo destinations and keeps mobile to the four working routes", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(
      <AppShell>
        <p>Path content</p>
      </AppShell>,
    );

    const desktopNav = screen.getByTestId("desktop-nav");
    const mobileNav = screen.getByTestId("mobile-nav");

    expect(desktopNav).toHaveTextContent("Learn");
    expect(desktopNav).toHaveTextContent("Practice");
    expect(desktopNav).toHaveTextContent("Leaderboard");
    expect(desktopNav).toHaveTextContent("Quests");
    expect(desktopNav).toHaveTextContent("Shop");
    expect(desktopNav).toHaveTextContent("Profile");
    expect(desktopNav).toHaveTextContent("More");
    expect(desktopNav.querySelectorAll("img, svg").length).toBeGreaterThanOrEqual(7);
    expect(desktopNav.querySelector('img[src="/icons/nav-learn-hd.png"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(desktopNav.querySelector('img[src="/icons/practice-hd.png"]')).toBeInTheDocument();
    expect(
      desktopNav.querySelector('img[src="/icons/nav-leaderboard-hd.png"]'),
    ).toBeInTheDocument();
    expect(desktopNav.querySelector('img[src="/icons/nav-quests-hd.png"]')).toBeInTheDocument();
    expect(desktopNav.querySelector('img[src="/icons/nav-shop-hd.png"]')).toBeInTheDocument();
    expect(desktopNav.querySelector("svg[data-initial]")).toHaveAttribute(
      "data-initial",
      DEFAULT_LEARNER_INITIAL,
    );
    expect(screen.getByText("duolingo")).toBeInTheDocument();

    expect(mobileNav).toHaveTextContent("Learn");
    expect(mobileNav.querySelectorAll("img, svg").length).toBeGreaterThanOrEqual(4);
    expect(mobileNav.querySelector('img[src="/icons/nav-learn-hd.png"]')).toBeInTheDocument();
    expect(mobileNav.querySelector('img[src="/icons/nav-leaderboard-hd.png"]')).toBeInTheDocument();
    expect(mobileNav.querySelector("svg[data-initial]")).toHaveAttribute(
      "data-initial",
      DEFAULT_LEARNER_INITIAL,
    );
    expect(mobileNav).toHaveTextContent("Leaderboard");
    expect(mobileNav).toHaveTextContent("Profile");
    expect(mobileNav).toHaveTextContent("Settings");
    expect(mobileNav).not.toHaveTextContent("Practice");
    expect(mobileNav).not.toHaveTextContent("Quests");
    expect(mobileNav).not.toHaveTextContent("More");

    expect(screen.getByText("Path content")).toBeInTheDocument();
  });

  it("announces Practice, Quests, and Shop as Coming Soon", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(
      <AppShell>
        <p>Path content</p>
      </AppShell>,
    );

    await userEvent.click(screen.getByRole("button", { name: /Practice/ }));
    expect(await screen.findByText("Practice Hub — Coming Soon")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Quests/ }));
    expect(await screen.findByText("Daily Quests — Coming Soon")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Shop/ }));
    expect(await screen.findByText("Shop & Super — Coming Soon")).toBeInTheDocument();
  });

  it("opens a dismissable MORE flyout with Coming Soon rows and Settings", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(
      <AppShell>
        <p>Path content</p>
      </AppShell>,
    );

    await userEvent.click(screen.getByRole("button", { name: /More/ }));
    const moreMenu = screen.getByRole("menu", { name: "More options" });
    expect(moreMenu).toBeInTheDocument();
    expect(moreMenu.querySelector('img[src="/icons/duo-eng-test-hd.png"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(moreMenu.querySelector('img[src="/icons/podcast-hd.png"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByRole("menuitem", { name: "Duolingo English Test" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Podcast" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Settings" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Help" })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: "Reset demo progress" })).toBeInTheDocument();

    await userEvent.click(screen.getByRole("menuitem", { name: "Podcast" }));
    expect((await screen.findAllByText("Coming Soon")).length).toBeGreaterThan(1);
    expect(screen.queryByRole("menu", { name: "More options" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /More/ }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("menu", { name: "More options" })).not.toBeInTheDocument();
  });
});
