import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ExerciseRenderer } from "@/features/lesson/ExerciseRenderer";
import { TranslateExercise } from "@/features/lesson/exercises/TranslateExercise";
import { LessonFeedbackBar } from "@/features/lesson/LessonFeedbackBar";
import { OutOfHeartsModal } from "@/features/lesson/OutOfHeartsModal";
import { QuitConfirmModal } from "@/features/lesson/QuitConfirmModal";
import { LessonCompleteModal } from "@/features/lesson/LessonCompleteModal";
import type {
  AnswerResult,
  CompleteResult,
  SessionExercise,
  TranslateDraft,
  TypeAnswerDraft,
} from "@/types/session";
import { STATS_FIXTURE } from "./fixtures";

afterEach(() => {
  cleanup();
});

const MULTIPLE_CHOICE: SessionExercise = {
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
};

const TRANSLATE: SessionExercise = {
  id: 2,
  code: "food-1-ex-2",
  exercise_type: "translate",
  prompt: "Good morning (Food)",
  instruction: "Write this in Spanish",
  explanation: null,
  options_json: { word_bank: ["Buenos", "días", "noches"] },
  content_json: {
    source_sentence: "Good morning",
    source_language: "English",
    target_language: "Spanish",
  },
  order_index: 2,
};

const MATCH_PAIRS: SessionExercise = {
  id: 3,
  code: "food-1-ex-3",
  exercise_type: "match_pairs",
  prompt: "Match the Food words",
  instruction: "Tap the matching pairs",
  explanation: null,
  options_json: {
    left_items: [
      { id: "l1", text: "please" },
      { id: "l2", text: "thanks" },
    ],
    right_items: [
      { id: "r1", text: "por favor" },
      { id: "r2", text: "gracias" },
    ],
  },
  content_json: { instruction_hint: "Match each English word to Spanish." },
  order_index: 3,
};

const FILL_BLANK: SessionExercise = {
  id: 4,
  code: "food-1-ex-4",
  exercise_type: "fill_blank",
  prompt: "Complete the greeting (Food)",
  instruction: "Fill in the blank",
  explanation: null,
  options_json: { choices: ["días", "noches"] },
  content_json: {
    sentence_before: "Buenos ",
    sentence_after: ".",
    translation_hint: "Good morning.",
  },
  order_index: 4,
};

const TYPE_ANSWER: SessionExercise = {
  id: 5,
  code: "food-1-ex-5",
  exercise_type: "type_answer",
  prompt: "Type the translation (Food)",
  instruction: "Type the Spanish translation",
  explanation: null,
  options_json: null,
  content_json: { source_sentence: "Thank you", placeholder: "Type in Spanish" },
  order_index: 5,
};

const WRONG_ANSWER: AnswerResult = {
  is_correct: false,
  correct_answer_display: "Hola",
  explanation: "Hola means hello.",
  hearts_remaining: 4,
  max_hearts: 5,
  session_status: "in_progress",
  current_exercise_index: 1,
  correct_count: 0,
  mistakes_count: 1,
};

/**
 * Minimal DataTransfer stub for HTML5 drag-and-drop tests in jsdom.
 */
function createDragDataTransfer(): DataTransfer {
  const store = new Map<string, string>();
  return {
    dropEffect: "move",
    effectAllowed: "all",
    files: [] as unknown as FileList,
    items: [] as unknown as DataTransferItemList,
    types: [],
    clearData: (format?: string) => {
      if (format) {
        store.delete(format);
        return;
      }
      store.clear();
    },
    getData: (format: string) => store.get(format) ?? "",
    setData: (format: string, data: string) => {
      store.set(format, data);
    },
    setDragImage: () => undefined,
  } as unknown as DataTransfer;
}

const COMPLETE_RESULT: CompleteResult = {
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
};

describe("lesson exercise components", () => {
  it("renders multiple choice cards with shortcut badges", async () => {
    const onChange = vi.fn();
    render(
      <ExerciseRenderer
        exercise={MULTIPLE_CHOICE}
        draft={null}
        disabled={false}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("heading", { name: "Hello" })).toBeInTheDocument();
    expect(screen.getByText("1")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: /Hola/ }));
    expect(onChange).toHaveBeenCalledWith({ type: "multiple_choice", choiceId: "a" });
  });

  it("moves translate tokens between the bank and answer row", async () => {
    const onChange = vi.fn();
    render(
      <ExerciseRenderer exercise={TRANSLATE} draft={null} disabled={false} onChange={onChange} />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Buenos" }));
    expect(onChange).toHaveBeenCalledWith({ type: "translate", tokens: ["Buenos"] });
  });

  it("taps translate tiles out of the answer row and back into the bank", async () => {
    function TranslateHarness() {
      const [draft, setDraft] = useState<TranslateDraft | null>(null);
      return (
        <TranslateExercise
          exercise={TRANSLATE}
          draft={draft}
          disabled={false}
          onChange={setDraft}
        />
      );
    }

    render(<TranslateHarness />);
    await userEvent.click(screen.getByRole("button", { name: "Buenos" }));
    await userEvent.click(screen.getByRole("button", { name: "días" }));
    const answer = screen.getByRole("group", { name: "Answer" });
    expect(answer).toHaveTextContent("Buenos");
    expect(answer).toHaveTextContent("días");

    await userEvent.click(screen.getByRole("button", { name: "Buenos" }));
    expect(answer).not.toHaveTextContent("Buenos");
    expect(screen.getByRole("group", { name: "Word bank" })).toHaveTextContent("Buenos");
  });

  it("drags translate tiles into the answer tray, reorders them, and drops them back", () => {
    function TranslateHarness() {
      const [draft, setDraft] = useState<TranslateDraft | null>(null);
      return (
        <TranslateExercise
          exercise={TRANSLATE}
          draft={draft}
          disabled={false}
          onChange={setDraft}
        />
      );
    }

    render(<TranslateHarness />);
    const dataTransfer = createDragDataTransfer();

    fireEvent.dragStart(screen.getByRole("button", { name: "días" }), { dataTransfer });
    fireEvent.dragOver(screen.getByRole("group", { name: "Answer" }), { dataTransfer });
    const answerZone = screen.getByRole("group", { name: "Answer" });
    expect(answerZone.className).toContain("border-duo-blue");
    expect(answerZone.className).toContain("bg-duo-nav-active");
    expect(answerZone.className).not.toContain("bg-[#ddf4ff]");
    fireEvent.drop(answerZone, { dataTransfer });

    fireEvent.dragStart(screen.getByRole("button", { name: "Buenos" }), { dataTransfer });
    fireEvent.drop(screen.getByRole("group", { name: "Answer" }), { dataTransfer });

    const answerButtons = screen.getByRole("group", { name: "Answer" }).querySelectorAll("button");
    expect([...answerButtons].map((button) => button.textContent)).toEqual(["días", "Buenos"]);

    fireEvent.dragStart(answerButtons[0], { dataTransfer });
    fireEvent.drop(answerButtons[1], { dataTransfer });
    const reordered = screen.getByRole("group", { name: "Answer" }).querySelectorAll("button");
    expect([...reordered].map((button) => button.textContent)).toEqual(["Buenos", "días"]);

    fireEvent.dragStart(reordered[0], { dataTransfer });
    fireEvent.dragOver(screen.getByRole("group", { name: "Word bank" }), { dataTransfer });
    const bankZone = screen.getByRole("group", { name: "Word bank" });
    expect(bankZone.className).toContain("bg-duo-nav-active");
    expect(bankZone.className).not.toContain("bg-[#ddf4ff]");
    fireEvent.drop(bankZone, { dataTransfer });
    expect(screen.getByRole("group", { name: "Answer" })).not.toHaveTextContent("Buenos");
    expect(screen.getByRole("group", { name: "Word bank" })).toHaveTextContent("Buenos");
  });

  it("builds match pairs locally without submitting", async () => {
    const onChange = vi.fn();
    render(
      <ExerciseRenderer exercise={MATCH_PAIRS} draft={null} disabled={false} onChange={onChange} />,
    );

    await userEvent.click(screen.getByRole("button", { name: "please" }));
    await userEvent.click(screen.getByRole("button", { name: "por favor" }));
    expect(onChange).toHaveBeenCalledWith({ type: "match_pairs", pairs: { l1: "r1" } });
  });

  it("selects a fill-blank chip", async () => {
    const onChange = vi.fn();
    render(
      <ExerciseRenderer exercise={FILL_BLANK} draft={null} disabled={false} onChange={onChange} />,
    );

    await userEvent.click(screen.getByRole("button", { name: "días" }));
    expect(onChange).toHaveBeenCalledWith({ type: "fill_blank", answer: "días" });
  });

  it("accepts typed answers", async () => {
    function TypeAnswerHarness() {
      const [draft, setDraft] = useState<TypeAnswerDraft | null>(null);
      return (
        <ExerciseRenderer
          exercise={TYPE_ANSWER}
          draft={draft}
          disabled={false}
          onChange={(next) => {
            if (next.type === "type_answer") {
              setDraft(next);
            }
          }}
        />
      );
    }

    render(<TypeAnswerHarness />);
    await userEvent.type(screen.getByPlaceholderText("Type in Spanish"), "gracias");
    expect(screen.getByPlaceholderText("Type in Spanish")).toHaveValue("gracias");
  });
});

describe("lesson feedback and modals", () => {
  it("keeps CHECK disabled until the draft is valid", () => {
    render(
      <LessonFeedbackBar
        playerState="ready"
        canCheck={false}
        answerResult={null}
        onCheck={vi.fn()}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: "CHECK" })).toBeDisabled();
  });

  it("shows the green CONTINUE bar after a correct answer", async () => {
    const onContinue = vi.fn();
    render(
      <LessonFeedbackBar
        playerState="feedback_correct"
        canCheck={false}
        answerResult={{ ...WRONG_ANSWER, is_correct: true }}
        onCheck={vi.fn()}
        onContinue={onContinue}
      />,
    );
    expect(screen.getByText("Nice!")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "CONTINUE" }));
    expect(onContinue).toHaveBeenCalled();
  });

  it("shows the correct solution after a wrong answer", () => {
    render(
      <LessonFeedbackBar
        playerState="feedback_incorrect"
        canCheck={false}
        answerResult={WRONG_ANSWER}
        onCheck={vi.fn()}
        onContinue={vi.fn()}
      />,
    );
    expect(screen.getByText("Correct solution:")).toBeInTheDocument();
    expect(screen.getByText("Hola")).toBeInTheDocument();
  });

  it("confirms quit from the lesson shell", async () => {
    const onEndSession = vi.fn();
    render(
      <QuitConfirmModal
        isOpen
        isLeaving={false}
        onKeepLearning={vi.fn()}
        onEndSession={onEndSession}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "End Session" }));
    expect(onEndSession).toHaveBeenCalled();
  });

  it("shows Lesson Complete XP and Out of Hearts actions", () => {
    const { rerender } = render(
      <LessonCompleteModal result={COMPLETE_RESULT} onContinue={vi.fn()} />,
    );
    expect(screen.getByRole("dialog", { name: "Lesson complete" })).toBeInTheDocument();
    expect(screen.getByText("+10")).toBeInTheDocument();

    rerender(
      <OutOfHeartsModal isOpen isPracticing={false} onPractice={vi.fn()} onBackToPath={vi.fn()} />,
    );
    expect(screen.getByRole("dialog", { name: "Out of hearts" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Refill (+1 Heart)" })).toBeInTheDocument();
  });
});
