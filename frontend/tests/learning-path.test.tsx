import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { LearningPath } from "@/features/learning-path/LearningPath";
import { useUiStore } from "@/store/ui-store";
import { COURSE_PATH_FIXTURE, mockApiFetch } from "./fixtures";

afterEach(() => {
  cleanup();
  useUiStore.setState({
    openSkillId: null,
    learnerRevision: 0,
    cachedCoursePath: null,
  });
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("LearningPath", () => {
  it("renders completed, available, and locked skill states from the API", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(<LearningPath />);

    const completedNode = await screen.findByRole("button", { name: "Greetings, completed" });
    const lockedNode = screen.getByRole("button", { name: "Family, locked" });
    expect(completedNode).toBeInTheDocument();
    expect(completedNode).toHaveClass(
      "bg-duo-green",
      "border-duo-green-shadow",
      "text-white",
      "border-b-[7px]",
      "cursor-pointer",
      "rounded-full",
    );
    expect(completedNode).toHaveStyle({ width: "70px", height: "70px" });
    expect(completedNode.querySelector("svg")).toHaveAttribute("stroke-width", "3.5");
    expect(completedNode.querySelector("path")).toHaveAttribute("d", "M5.2 12.4 9.6 16.8 18.8 7.2");
    expect(completedNode.parentElement?.querySelector(":scope > svg")).toBeNull();
    const availableNode = screen.getByRole("button", { name: "Food, available" });
    expect(availableNode).toBeInTheDocument();
    expect(availableNode.parentElement?.querySelector(":scope > svg")).not.toBeNull();
    expect(lockedNode).toBeInTheDocument();
    expect(lockedNode.parentElement?.querySelector(":scope > svg")).toBeNull();
    expect(screen.getByText("START")).toBeInTheDocument();
    expect(screen.getByText("Crown")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Foundations" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Foundations" }).closest(".sticky")).toHaveClass(
      "sticky",
      "top-[58px]",
      "z-30",
      "bg-duo-surface",
      "pt-3",
      "pb-2",
      "lg:top-0",
      "lg:pt-4",
    );
    expect(screen.getAllByRole("button", { name: "Guidebook" })).toHaveLength(1);
    expect(screen.getByRole("button", { name: "Guidebook" }).querySelector("img")).toHaveAttribute(
      "src",
      "/icons/guidebook.png",
    );
    expect(screen.getByText("Daily life")).toBeInTheDocument();
    expect(screen.getByText("Around town")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Daily life" })).not.toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Learning mascot" })).toBeInTheDocument();
    const unitTwoCharacter = screen.getByRole("img", { name: "Unit 2 path character" });
    const unitThreeCharacter = screen.getByRole("img", { name: "Unit 3 path character" });
    expect(unitTwoCharacter).toHaveClass("left-10");
    expect(unitTwoCharacter).toHaveAttribute("src", "/icons/hum_grayscale.png");
    expect(unitTwoCharacter).toHaveAttribute("data-locked", "true");
    expect(unitThreeCharacter).toHaveClass("right-16");
    expect(unitThreeCharacter).toHaveAttribute("src", "/icons/hum2_grayscale.png");
    expect(unitThreeCharacter).toHaveAttribute("data-locked", "true");
  });

  it("falls back to Unit 1 in JSDOM and updates the pinned banner after scroll", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(<LearningPath />);

    expect(await screen.findByRole("heading", { name: "Foundations" })).toBeInTheDocument();

    const sections = [...document.querySelectorAll<HTMLElement>("[data-unit-section]")];
    sections.forEach((section, index) => {
      vi.spyOn(section, "getBoundingClientRect").mockReturnValue({
        x: 0,
        y: index === 0 ? -240 : 80,
        top: index === 0 ? -240 : 80,
        left: 0,
        bottom: 400,
        right: 320,
        width: 320,
        height: 640,
        toJSON: () => ({}),
      });
    });

    fireEvent.scroll(window);
    expect(screen.getByRole("heading", { name: "Around town" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Foundations" })).not.toBeInTheDocument();
  });

  it("opens START +10 XP for an available skill", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(<LearningPath />);

    await userEvent.click(await screen.findByRole("button", { name: "Food, available" }));

    expect(screen.getByRole("dialog", { name: "Food lessons" })).toBeInTheDocument();
    expect(screen.getByText("Lesson 1 of 2")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "START +10 XP" })).toHaveAttribute(
      "href",
      "/lesson/201",
    );

    await userEvent.click(screen.getByRole("link", { name: "START +10 XP" }));
    expect(screen.queryByRole("dialog", { name: "Food lessons" })).not.toBeInTheDocument();
  });

  it("opens PRACTICE +5 XP for a completed skill", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(<LearningPath />);

    await userEvent.click(await screen.findByRole("button", { name: "Greetings, completed" }));

    expect(screen.getByText("Lesson 3 of 3")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "PRACTICE +5 XP" })).toHaveAttribute(
      "href",
      "/lesson/101",
    );
  });

  it("closes an open skill popover when clicking path whitespace", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(<LearningPath />);

    await userEvent.click(await screen.findByRole("button", { name: "Food, available" }));
    expect(screen.getByRole("dialog", { name: "Food lessons" })).toBeInTheDocument();

    // The unit banner sits on the path, outside the open node, so this click must dismiss.
    await userEvent.click(screen.getByRole("heading", { name: "Foundations" }));
    expect(screen.queryByRole("dialog", { name: "Food lessons" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Food, available" }));
    expect(screen.getByRole("dialog", { name: "Food lessons" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Food, available" }));
    expect(screen.queryByRole("dialog", { name: "Food lessons" })).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Food, available" }));
    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Food lessons" })).not.toBeInTheDocument();
  });

  it("explains a locked skill and does not offer a lesson link", async () => {
    vi.stubGlobal("fetch", mockApiFetch());
    render(<LearningPath />);

    await userEvent.click(await screen.findByRole("button", { name: "Family, locked" }));

    expect(screen.getByRole("dialog", { name: "Family locked" })).toBeInTheDocument();
    expect(
      screen.getByText("Complete all lessons in the previous skill to unlock!"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /START/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /PRACTICE/ })).not.toBeInTheDocument();
  });

  it("shows an error retry state when the path request fails", async () => {
    const fetchMock = vi.fn(mockApiFetch({ pathError: true }));
    vi.stubGlobal("fetch", fetchMock);
    render(<LearningPath />);

    expect(await screen.findByText("Could not load the learning path")).toBeInTheDocument();
    fetchMock.mockImplementation(mockApiFetch());
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("button", { name: "Food, available" })).toBeInTheDocument();
  });

  it("shows a cached path immediately and still refreshes fresh API data", async () => {
    useUiStore.setState({ cachedCoursePath: COURSE_PATH_FIXTURE });
    vi.stubGlobal("fetch", mockApiFetch({ pathDelayMs: 40 }));
    render(<LearningPath />);

    expect(screen.getByTestId("learning-path-ready")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Food, available" })).toBeInTheDocument();
    expect(screen.queryByText("Loading learning path")).not.toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Greetings, completed" })).toBeInTheDocument();
    expect(useUiStore.getState().cachedCoursePath?.units[0]?.skills[1]?.title).toBe("Food");
  });
});
