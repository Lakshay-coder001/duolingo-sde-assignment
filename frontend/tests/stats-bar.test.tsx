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
