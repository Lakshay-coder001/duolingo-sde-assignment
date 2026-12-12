import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LessonPlayer } from "@/features/lesson/LessonPlayer";
import { useLessonStore } from "@/store/lesson-store";
import { STATS_FIXTURE } from "./fixtures";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

const SESSION_PAYLOAD = {
  session: {
    id: 9,
    lesson_id: 201,
    status: "in_progress",
    current_exercise_index: 0,
    correct_count: 0,
    mistakes_count: 0,
    xp_awarded: 0,
    hearts: 5,
    max_hearts: 5,
  },
  lesson_title: "A coffee please",
  skill_title: "Food",
  exercises: [
    {
      id: 1,
      code: "food-1-ex-1",
      exercise_type: "multiple_choice",
      prompt: "Hello (Food)",
      instruction: "Select the correct translation",
      explanation: null,
      options_json: {
        choices: [
          { id: "a", text: "Hola" },
          { id: "b", text: "Adiós" },
          { id: "c", text: "Gracias" },
        ],
      },
      content_json: { question_text: "Hello" },
      order_index: 1,
    },
  ],
  attempts: [],
};

afterEach(() => {
  cleanup();
  useLessonStore.getState().resetLesson();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  push.mockReset();
});

beforeEach(() => {
  let nextId = 0;
  vi.spyOn(crypto, "randomUUID").mockImplementation(() => `req-${++nextId}`);
});

/**
 * Build a fetch mock that can fail the first answer submit.
 */
function mockLessonFetch(options?: { failFirstAnswer?: boolean; failSession?: boolean }) {
  let answerCalls = 0;
  return vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? "GET";
    if (url.endsWith("/api/v1/sessions") && method === "POST") {
      return new Response(JSON.stringify(SESSION_PAYLOAD), { status: 200 });
    }
    if (url.includes("/answers") && method === "POST") {
      answerCalls += 1;
      if (options?.failFirstAnswer && answerCalls === 1) {
        throw new TypeError("Failed to fetch");
      }
      return new Response(
        JSON.stringify({
          is_correct: options?.failSession ? false : true,
          correct_answer_display: "Hola",
          explanation: "Hola means hello.",
          hearts_remaining: options?.failSession ? 0 : 5,
          max_hearts: 5,
          session_status: options?.failSession ? "failed" : "in_progress",
          current_exercise_index: 1,
          correct_count: options?.failSession ? 0 : 1,
          mistakes_count: options?.failSession ? 1 : 0,
        }),
        { status: 200 },
      );
    }
    if (url.endsWith("/complete") && method === "POST") {
      return new Response(
        JSON.stringify({
          session_status: "completed",
          xp_awarded: 10,
          is_replay: false,
          accuracy_percent: 100,
          stats: STATS_FIXTURE,
          skill_progress: {
            skill_id: 12,
            skill_code: "unit-1-food",
            completed_lessons: 1,
            total_lessons: 2,
            crowns: 0,
            is_completed: false,
          },
        }),
        { status: 200 },
      );
    }
    if (url.endsWith("/abandon") && method === "POST") {
      return new Response(JSON.stringify({ session_id: 9, session_status: "abandoned" }), {
        status: 200,
      });
    }
    if (url.includes("/api/v1/hearts/practice") && method === "POST") {
      return new Response(JSON.stringify({ ...STATS_FIXTURE, hearts: 1 }), { status: 200 });
    }
    return new Response(JSON.stringify({ detail: "Not Found", code: "HTTP_ERROR" }), {
      status: 404,
    });
  });
}

describe("LessonPlayer", () => {
  it("reuses the same request_id after a network retry", async () => {
    const fetchMock = mockLessonFetch({ failFirstAnswer: true });
    vi.stubGlobal("fetch", fetchMock);
    render(<LessonPlayer lessonId={201} />);

    await userEvent.click(await screen.findByRole("button", { name: /Hola/ }));
    await userEvent.click(screen.getByRole("button", { name: "CHECK" }));
    expect(await screen.findByText("Failed to fetch")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Retry" }));
    await waitFor(() => {
      expect(screen.getByText("Nice!")).toBeInTheDocument();
    });

    const answerBodies = fetchMock.mock.calls
      .filter(([url, init]) => String(url).includes("/answers") && init?.method === "POST")
      .map(([, init]) => JSON.parse(String(init?.body)));
    expect(answerBodies).toHaveLength(2);
    expect(answerBodies[0].request_id).toBe(answerBodies[1].request_id);
    expect(answerBodies[0].answer).toEqual({ choice_id: "a" });
  });

  it("shows the out-of-hearts modal after a failed session", async () => {
    vi.stubGlobal("fetch", mockLessonFetch({ failSession: true }));
    render(<LessonPlayer lessonId={201} />);

    await userEvent.click(await screen.findByRole("button", { name: /Adiós/ }));
    await userEvent.click(screen.getByRole("button", { name: "CHECK" }));
    expect(await screen.findByText("Correct solution:")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "CONTINUE" }));
    expect(await screen.findByRole("dialog", { name: "Out of hearts" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Refill (+1 Heart)" }));
    expect(await screen.findByText("+1 Heart restored!")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Out of hearts" })).not.toBeInTheDocument();
    });
    expect(await screen.findByRole("button", { name: /Hola/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "CHECK" })).toBeInTheDocument();
  });

  it("abandons the session from the quit modal", async () => {
    const fetchMock = mockLessonFetch();
    vi.stubGlobal("fetch", fetchMock);
    render(<LessonPlayer lessonId={201} />);

    await screen.findByRole("button", { name: /Hola/ });
    await userEvent.click(screen.getByRole("button", { name: "Quit lesson" }));
    await userEvent.click(screen.getByRole("button", { name: "End Session" }));
    await waitFor(() => {
      expect(push).toHaveBeenCalledWith("/learn");
    });
    expect(fetchMock.mock.calls.some(([url]) => String(url).endsWith("/abandon"))).toBe(true);
  });
});
