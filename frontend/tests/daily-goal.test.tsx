import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { RightSidebar } from "@/components/layout/RightSidebar";
import { ToastStack } from "@/components/ui/ToastStack";
import { DailyGoalCard } from "@/features/learning-path/DailyGoalCard";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import { STATS_FIXTURE, mockApiFetch } from "./fixtures";

const pathnameState = { current: "/learn" };

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameState.current,
}));

afterEach(() => {
  cleanup();
  useUiStore.setState({
    openSkillId: null,
    learnerRevision: 0,
    cachedCoursePath: null,
  });
  useToastStore.setState({ toasts: [] });
  pathnameState.current = "/learn";
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("Daily XP Goal", () => {
  it("shows today XP against the live daily goal on the mobile card", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(<DailyGoalCard />);

    expect(await screen.findByRole("heading", { name: "Daily XP Goal" })).toBeInTheDocument();
    expect(screen.getByText("30 / 20 XP")).toBeInTheDocument();
  });

  it("retries the mobile Daily XP Goal card after a failed stats load", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error("network down"))
      .mockImplementation(mockApiFetch());
    vi.stubGlobal("fetch", fetchMock);
    render(<DailyGoalCard />);

    expect(await screen.findByText("Could not load the daily goal")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("heading", { name: "Daily XP Goal" })).toBeInTheDocument();
  });

  it("updates the daily goal from the inline editor and toasts success", async () => {
    vi.stubGlobal(
      "fetch",
      mockApiFetch({
        stats: STATS_FIXTURE,
        goalStats: { ...STATS_FIXTURE, daily_xp_goal: 40 },
      }),
    );
    render(
      <>
        <DailyGoalCard />
        <ToastStack />
      </>,
    );

    await userEvent.click(await screen.findByRole("button", { name: "Edit daily XP goal" }));
    const input = screen.getByLabelText("Daily XP goal");
    await userEvent.clear(input);
    await userEvent.type(input, "40");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));

    expect(await screen.findByText("30 / 40 XP")).toBeInTheDocument();
    expect(await screen.findByText("Daily XP goal updated")).toBeInTheDocument();
  });

  it("keeps the desktop Daily XP Goal card synced with /me/stats", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(<RightSidebar />);

    expect(await screen.findByRole("heading", { name: "Daily XP Goal" })).toBeInTheDocument();
    expect(screen.getByText("30 / 20 XP")).toBeInTheDocument();
  });

  it("keeps only the stats row sticky and toasts Coming Soon from footer links", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(
      <>
        <RightSidebar />
        <ToastStack />
      </>,
    );

    const statsRow = (await screen.findByRole("heading", { name: "Daily XP Goal" })).closest(
      "aside",
    )?.firstElementChild;
    expect(statsRow).toHaveClass("sticky", "top-0", "z-30", "bg-duo-surface", "py-3");
    const cardsStack = screen.getByRole("heading", { name: "Daily XP Goal" }).closest(".sticky");
    expect(cardsStack).toHaveClass("sticky", "flex", "flex-col", "gap-3", "px-4", "pb-8");
    expect(cardsStack).toHaveStyle({ top: "68px" });

    await userEvent.click(screen.getByRole("button", { name: "ABOUT" }));
    expect(await screen.findByText("Info section — Coming Soon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ABOUT" }).parentElement).toHaveClass(
      "justify-between",
    );
    expect(screen.getByRole("button", { name: "INVESTORS" }).parentElement).toHaveClass("gap-x-8");
    expect(screen.getByRole("navigation", { name: "Info" }).firstElementChild).toHaveClass("gap-4");
    expect(screen.getByRole("button", { name: "BLOG" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "STORE" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "EFFICACY" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "CAREERS" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "INVESTORS" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "TERMS" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "PRIVACY" })).toBeInTheDocument();
  });

  it("replaces the /learn cards with a Set your status placeholder on /leaderboard", async () => {
    pathnameState.current = "/leaderboard";
    vi.stubGlobal("fetch", mockApiFetch());
    render(
      <>
        <RightSidebar />
        <ToastStack />
      </>,
    );

    expect(await screen.findByRole("heading", { name: "Set your status" })).toBeInTheDocument();
    expect(screen.getByText("Coming Soon")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Daily XP Goal" })).not.toBeInTheDocument();
    expect(screen.queryByText("Spanish")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Leaderboard" })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "View all" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /status$/ })).toHaveLength(12);
    await userEvent.click(screen.getByRole("button", { name: "Sunglasses owl status" }));
    expect(await screen.findByText("Friends & Social — Coming Soon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ABOUT" })).toBeInTheDocument();
    const statsRow = screen
      .getByRole("heading", { name: "Set your status" })
      .closest("aside")?.firstElementChild;
    expect(statsRow).toHaveClass("sticky", "top-0", "z-30", "bg-duo-surface");
    const statusStack = screen.getByRole("heading", { name: "Set your status" }).closest(".sticky");
    expect(statusStack).toHaveClass("sticky", "top-[68px]");
    expect(statusStack).toHaveStyle({ top: "68px" });
  });

  it("replaces the /learn cards with Profile social placeholders on /profile", async () => {
    pathnameState.current = "/profile";
    vi.stubGlobal("fetch", mockApiFetch());
    render(
      <>
        <RightSidebar />
        <ToastStack />
      </>,
    );

    expect(await screen.findByRole("tab", { name: "FOLLOWING" })).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Friends illustration" })).toHaveAttribute(
      "src",
      "/icons/friends-hd.png",
    );
    expect(screen.getByRole("tab", { name: "FOLLOWERS" })).toBeInTheDocument();
    expect(
      screen.getByText("Learning is more fun and effective when you connect with others."),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Add friends" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Daily XP Goal" })).not.toBeInTheDocument();
    expect(screen.queryByText("Spanish")).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Set your status" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("tab", { name: "FOLLOWERS" }));
    expect(screen.getByRole("tab", { name: "FOLLOWERS" })).toHaveAttribute("aria-selected", "true");

    await userEvent.click(screen.getByRole("button", { name: "Find friends" }));
    expect(await screen.findByText("Friends & Social — Coming Soon")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Invite friends" }));
    expect(screen.getAllByText("Friends & Social — Coming Soon").length).toBeGreaterThan(0);

    const statsRow = screen
      .getByRole("heading", { name: "Add friends" })
      .closest("aside")?.firstElementChild;
    expect(statsRow).toHaveClass("sticky", "top-0", "z-30", "bg-duo-surface");
    const socialStack = screen.getByRole("heading", { name: "Add friends" }).closest(".sticky");
    expect(socialStack).toHaveClass("sticky", "top-[68px]");
    expect(socialStack).toHaveStyle({ top: "68px" });
    expect(screen.getByRole("button", { name: "ABOUT" })).toBeInTheDocument();
  });

  it("replaces the /learn cards with settings Account cards on /settings", async () => {
    pathnameState.current = "/settings";
    vi.stubGlobal("fetch", mockApiFetch());
    render(
      <>
        <RightSidebar />
        <ToastStack />
      </>,
    );

    expect(await screen.findByRole("heading", { name: "Account" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Subscription" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Support" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Preferences" })).toHaveAttribute("href", "/settings");
    expect(screen.getByRole("link", { name: "Profile" })).toHaveAttribute("href", "/profile");
    expect(screen.getByRole("button", { name: "Reset demo progress" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Daily XP Goal" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "ABOUT" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Choose a plan" }));
    expect(await screen.findByText("Choose a plan — Coming Soon")).toBeInTheDocument();

    const settingsStack = screen.getByRole("heading", { name: "Account" }).closest(".sticky");
    expect(settingsStack).toHaveClass("sticky", "top-[68px]");
    expect(settingsStack).toHaveStyle({ top: "68px" });
  });
});
