import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LeaderboardNavIcon } from "@/components/layout/NavIcons";
import { GemStatIcon } from "@/components/layout/StatsIcons";
import { ToastStack } from "@/components/ui/ToastStack";
import { LeaderboardView } from "@/features/leaderboard/LeaderboardView";
import { ProfileView } from "@/features/profile/ProfileView";
import { SettingsView } from "@/features/settings/SettingsView";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import { STATS_FIXTURE, mockApiFetch } from "./fixtures";

const ORIGINAL_SCROLL_INTO_VIEW = HTMLElement.prototype.scrollIntoView;

afterEach(() => {
  cleanup();
  useUiStore.setState({
    openSkillId: null,
    learnerRevision: 0,
    cachedCoursePath: null,
  });
  useToastStore.setState({ toasts: [] });
  HTMLElement.prototype.scrollIntoView = ORIGINAL_SCROLL_INTO_VIEW;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  document.documentElement.classList.remove("dark");
});

describe("Profile", () => {
  it("renders live profile identity, stats, achievements, and the badges placeholder", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(
      <>
        <ProfileView />
        <ToastStack />
      </>,
    );

    expect(await screen.findByRole("heading", { name: "Demo Learner" })).toBeInTheDocument();
    expect(screen.getByText("@demo_learner")).toBeInTheDocument();
    expect(screen.getByText("Joined March 2026")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "0 Following" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "0 Followers" })).toBeInTheDocument();
    expect(screen.getByText("Day streak")).toBeInTheDocument();
    expect(screen.getByText("Total XP")).toBeInTheDocument();
    expect(screen.getByText("Completed skills")).toBeInTheDocument();
    expect(screen.getByText("Lessons completed")).toBeInTheDocument();
    expect(screen.getByText("Wildfire")).toBeInTheDocument();
    expect(screen.getByText("Sage")).toBeInTheDocument();
    expect(screen.getByText("Scholar")).toBeInTheDocument();
    expect(screen.getByText("1/3")).toBeInTheDocument();
    expect(screen.getByText("30/100")).toBeInTheDocument();
    expect(screen.getByText("1/7")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Achievements" })).toBeInTheDocument();
    expect(screen.getByText("Full Badges System — Coming Soon")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Edit profile" }));
    expect(await screen.findByText("Profile customization — Coming Soon")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "0 Following" }));
    expect(await screen.findByText("Friends & Social — Coming Soon")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "VIEW ALL" }));
    expect(screen.getAllByText("Full Badges System — Coming Soon").length).toBeGreaterThan(1);
  });

  it("shows an error retry state when the profile request fails", async () => {
    const fetchMock = vi.fn(mockApiFetch({ profileError: true }));
    vi.stubGlobal("fetch", fetchMock);
    render(<ProfileView />);

    expect(await screen.findByText("Could not load the profile")).toBeInTheDocument();
    fetchMock.mockImplementation(mockApiFetch());
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Demo Learner" })).toBeInTheDocument();
  });
});

describe("Leaderboard", () => {
  it("renders a centered league header, medal ranks, current learner, and friends placeholder", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    const { container } = render(<LeaderboardView />);

    expect(await screen.findByRole("heading", { name: "Bronze League" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Bronze League" }).closest("header")).toHaveClass(
      "sticky",
      "top-[58px]",
      "z-20",
      "bg-duo-surface",
      "pt-3",
      "lg:top-0",
      "lg:pt-4",
    );
    expect(screen.getByText("Ranked by XP • League promotion — Coming Soon")).toBeInTheDocument();
    const bronzeShield = container.querySelector('[data-league-shield="bronze"]');
    expect(bronzeShield).not.toBeNull();
    expect(bronzeShield).toHaveAttribute("src", "/icons/bronze-league.png");
    expect(container.querySelectorAll('[data-league-shield="locked"]')).toHaveLength(3);
    expect(container.querySelector('[data-league-shield="locked"]')?.tagName).toBe("svg");
    expect(screen.getByText("Sofia Ruiz")).toBeInTheDocument();
    expect(screen.getByText("Mateo Alvarez")).toBeInTheDocument();
    expect(screen.getByText("Lina Chen")).toBeInTheDocument();
    expect(screen.getByText("Demo Learner")).toBeInTheDocument();

    expect(container.querySelector('[data-rank-medal="1"]')).not.toBeNull();
    expect(container.querySelector('[data-rank-medal="2"]')).not.toBeNull();
    expect(container.querySelector('[data-rank-medal="3"]')).not.toBeNull();
    expect(screen.getByLabelText("Rank 4")).toHaveTextContent("4");
    expect(screen.getByLabelText("Rank 4")).toHaveClass("text-duo-green");

    const currentRow = screen.getByText("Demo Learner").closest("li");
    expect(currentRow).toHaveAttribute("data-current-user", "true");
    expect(currentRow).toHaveClass("bg-[#F2F4F7]", "rounded-2xl");
    expect(currentRow?.querySelector("[data-active-dot='true']")).not.toBeNull();
    expect(currentRow).not.toHaveClass("border-b-2");
    expect(screen.getByRole("list").parentElement).toHaveClass("max-w-xl");
    expect(screen.getByText("Friends & Social — Coming Soon")).toBeInTheDocument();
  });

  it("scrolls the current learner row into view after the leaderboard is ready", async () => {
    const scrollIntoView = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoView;
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    vi.stubGlobal("fetch", mockApiFetch());
    render(<LeaderboardView />);

    expect(await screen.findByRole("heading", { name: "Bronze League" })).toBeInTheDocument();
    await waitFor(() => {
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "smooth", block: "center" });
    });
  });

  it("uses instant leaderboard scrolling when reduced motion is preferred", async () => {
    const scrollIntoView = vi.fn();
    HTMLElement.prototype.scrollIntoView = scrollIntoView;
    vi.stubGlobal(
      "matchMedia",
      vi.fn().mockImplementation((query: string) => ({
        matches: query.includes("prefers-reduced-motion"),
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    vi.stubGlobal("fetch", mockApiFetch());
    render(<LeaderboardView />);

    expect(await screen.findByRole("heading", { name: "Bronze League" })).toBeInTheDocument();
    await waitFor(() => {
      expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "center" });
    });
  });
});

describe("Settings", () => {
  it("updates the daily XP goal from presets and toasts success", async () => {
    vi.stubGlobal(
      "fetch",
      mockApiFetch({
        stats: STATS_FIXTURE,
        goalStats: { ...STATS_FIXTURE, daily_xp_goal: 50 },
      }),
    );
    render(
      <>
        <SettingsView />
        <ToastStack />
      </>,
    );

    expect(await screen.findByRole("heading", { name: "Preferences" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "50 XP" }));
    await userEvent.click(screen.getByRole("button", { name: "Save daily goal" }));

    expect(await screen.findByText("30 / 50 XP today")).toBeInTheDocument();
    expect(await screen.findByText("Daily XP goal updated")).toBeInTheDocument();
  });

  it("renders lesson-experience Coming Soon toggles and the dark mode selector", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(
      <>
        <SettingsView />
        <ToastStack />
      </>,
    );

    expect(await screen.findByRole("heading", { name: "Preferences" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Daily goal" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Lesson experience" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Sound effects" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Animations" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Motivational messages" })).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: "Listening exercises" })).toBeInTheDocument();
    expect(screen.getByLabelText("Dark mode")).toHaveValue("off");

    await userEvent.click(screen.getByRole("switch", { name: "Sound effects" }));
    expect(await screen.findByText("Sound effects — Coming Soon")).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText("Dark mode"), "on");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    await userEvent.selectOptions(screen.getByLabelText("Dark mode"), "off");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });
});

describe("Stage 7 icons", () => {
  it("draws a faceted gem and uses the leaderboard shield image", () => {
    const { container: gem } = render(<GemStatIcon />);
    const { container: shield } = render(<LeaderboardNavIcon />);

    expect(gem.querySelectorAll("path").length).toBeGreaterThanOrEqual(8);
    const image = shield.querySelector("img");
    expect(image).toHaveAttribute("src", "/icons/nav-leaderboard-hd.png");
    expect(image).toHaveAttribute("alt", "");
    expect(image).toHaveAttribute("aria-hidden", "true");
  });
});
