import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { StatsBar } from "@/components/layout/StatsBar";
import { ToastStack } from "@/components/ui/ToastStack";
import { useToastStore } from "@/store/toast-store";
import { useUiStore } from "@/store/ui-store";
import { STATS_FIXTURE, mockApiFetch } from "./fixtures";

afterEach(() => {
  cleanup();
  useUiStore.setState({
    openSkillId: null,
    learnerRevision: 0,
    cachedCoursePath: null,
  });
  useToastStore.setState({ toasts: [] });
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("StatsBar", () => {
  it("shows streak, gems, and hearts from the stats API", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(<StatsBar />);

    expect(await screen.findByRole("button", { name: "Streak 1" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Gems 500" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hearts 3 of 5" })).toBeInTheDocument();
  });

  it("opens streak and hearts popovers with practice ready for Stage 6", async () => {
    vi.stubGlobal("fetch", mockApiFetch({ stats: STATS_FIXTURE }));
    render(<StatsBar />);

    await userEvent.click(await screen.findByRole("button", { name: "Streak 1" }));
    expect(screen.getByRole("dialog", { name: "Streak details" })).toBeInTheDocument();
    expect(screen.getByText("1 day streak")).toBeInTheDocument();
    expect(screen.getByText("Longest streak: 4")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Hearts 3 of 5" }));
    expect(screen.getByRole("dialog", { name: "Hearts details" })).toBeInTheDocument();
    expect(screen.getByText("3/5 hearts")).toBeInTheDocument();
    expect(screen.getByText("Next heart in 15:00")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Refill (+1 Heart)" })).toBeEnabled();
  });

  it("opens stats popovers on hover and renders the redesigned streak details", async () => {
    vi.stubGlobal("fetch", mockApiFetch({ stats: STATS_FIXTURE }));
    render(
      <>
        <StatsBar />
        <ToastStack />
      </>,
    );

    const streakButton = await screen.findByRole("button", { name: "Streak 1" });
    await userEvent.hover(streakButton);

    const streakDialog = screen.getByRole("dialog", { name: "Streak details" });
    expect(streakDialog).toHaveClass("w-80", "max-w-[calc(100vw-1.5rem)]");
    expect(screen.getByText("1 day streak")).toBeInTheDocument();
    expect(screen.getByText("Great job extending your streak today!")).toBeInTheDocument();
    expect(screen.getByText("Longest streak: 4")).toBeInTheDocument();
    expect(screen.getByText("Friend Streaks")).toBeInTheDocument();
    expect(screen.getByText("0 active Friend Streaks")).toBeInTheDocument();
    expect(streakDialog.querySelector('img[src="/icons/friend-streak.png"]')).not.toBeNull();
    expect(screen.getByText("Streak Society")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Reach a 7 day streak to join the Streak Society and earn exclusive rewards.",
      ),
    ).toBeInTheDocument();

    const weekdayLabels = ["M", "T", "W", "T", "F", "S", "S"];
    const todayIndex = new Date().getUTCDay() === 0 ? 6 : new Date().getUTCDay() - 1;
    const todayLetter = streakDialog.querySelector('[data-today="true"]');
    expect(todayLetter).toHaveTextContent(weekdayLabels[todayIndex]);
    expect(streakDialog.querySelectorAll('[data-streak-day="complete"]')).toHaveLength(1);

    await userEvent.click(screen.getByRole("button", { name: "VIEW LIST" }));
    expect(await screen.findByText("Friends & Social — Coming Soon")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "VIEW MORE" }));
    expect(await screen.findByText("Streak Society — Coming Soon")).toBeInTheDocument();

    await userEvent.hover(screen.getByRole("button", { name: "Gems 500" }));
    expect(screen.getByRole("dialog", { name: "Gems details" })).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Streak details" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Course language" }));
    expect(screen.getByRole("dialog", { name: "Course switcher" })).toBeInTheDocument();
  });

  it("asks the learner to practice when today's XP is still zero", async () => {
    vi.stubGlobal(
      "fetch",
      mockApiFetch({
        stats: { ...STATS_FIXTURE, today_xp: 0, current_streak: 1 },
      }),
    );
    render(<StatsBar />);

    await userEvent.click(await screen.findByRole("button", { name: "Streak 1" }));
    expect(screen.getByText("Do a lesson today to extend your streak!")).toBeInTheDocument();
    expect(
      screen
        .getByRole("dialog", { name: "Streak details" })
        .querySelectorAll('[data-streak-day="complete"]'),
    ).toHaveLength(1);
  });

  it("restores a heart from the hearts popover practice CTA", async () => {
    vi.stubGlobal(
      "fetch",
      mockApiFetch({
        stats: STATS_FIXTURE,
        practicedStats: { ...STATS_FIXTURE, hearts: 4, next_heart_in_seconds: 1800 },
      }),
    );
    render(
      <>
        <StatsBar />
        <ToastStack />
      </>,
    );

    await userEvent.click(await screen.findByRole("button", { name: "Hearts 3 of 5" }));
    await userEvent.click(screen.getByRole("button", { name: "Refill (+1 Heart)" }));
    expect(await screen.findByRole("button", { name: "Hearts 4 of 5" })).toBeInTheDocument();
    expect(await screen.findByText("+1 Heart restored!")).toBeInTheDocument();
  });

  it("refills a heart when two StatsBar instances are mounted", async () => {
    const fetchMock = vi.fn(
      mockApiFetch({
        stats: STATS_FIXTURE,
        practicedStats: { ...STATS_FIXTURE, hearts: 4, next_heart_in_seconds: 1800 },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);
    render(
      <>
        <StatsBar placement="header" />
        <StatsBar placement="sidebar" />
        <ToastStack />
      </>,
    );

    const heartsButtons = await screen.findAllByRole("button", { name: "Hearts 3 of 5" });
    expect(heartsButtons).toHaveLength(2);

    await userEvent.click(heartsButtons[0]);
    const heartsDialog = screen.getByRole("dialog", { name: "Hearts details" });
    await userEvent.click(within(heartsDialog).getByRole("button", { name: "Refill (+1 Heart)" }));

    const practiceCalls = fetchMock.mock.calls.filter(
      ([url, init]) => String(url).includes("/api/v1/hearts/practice") && init?.method === "POST",
    );
    expect(practiceCalls).toHaveLength(1);
    expect(await screen.findAllByRole("button", { name: "Hearts 4 of 5" })).toHaveLength(2);
    expect(await screen.findByText("+1 Heart restored!")).toBeInTheDocument();
    expect(screen.getByText("Next heart in 30:00")).toBeInTheDocument();
  });
});
