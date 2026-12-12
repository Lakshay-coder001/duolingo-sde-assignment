"use client";

import { useRef, useState, type DragEvent } from "react";

import { readJsonString, readJsonStringArray } from "@/lib/exercise-draft";
import type { SessionExercise, TranslateDraft } from "@/types/session";

type TranslateExerciseProps = {
  exercise: SessionExercise;
  draft: TranslateDraft | null;
  disabled: boolean;
  onChange: (draft: TranslateDraft) => void;
};

type TileSource = "bank" | "answer";

type DragPayload = {
  source: TileSource;
  index: number;
};

type DropZone = "answer" | "bank";

const DRAG_MIME = "application/x-duo-translate-tile";

const TILE_CLASS =
  "rounded-xl border-2 border-b-4 border-duo-border bg-duo-surface px-3 py-2 font-bold text-duo-text hover:bg-duo-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-duo-blue disabled:cursor-not-allowed";

/**
 * Remaining bank tiles, counting duplicate tokens independently.
 */
function remainingBankTokens(wordBank: string[], selected: string[]): string[] {
  return wordBank.filter((token, index) => {
    const usedCount = selected.filter((item) => item === token).length;
    const earlier = wordBank.slice(0, index).filter((item) => item === token).length;
    return earlier >= usedCount;
  });
}

/**
 * Move one selected token to a new index inside the answer tray.
 */
function reorderTokens(tokens: string[], fromIndex: number, toIndex: number): string[] {
  if (fromIndex === toIndex || fromIndex < 0 || fromIndex >= tokens.length) {
    return tokens;
  }
  const next = [...tokens];
  const [moved] = next.splice(fromIndex, 1);
  const insertAt = Math.max(0, Math.min(toIndex, next.length));
  next.splice(insertAt, 0, moved);
  return next;
}

/**
 * Word-bank translate exercise with tap and drag-and-drop tile movement.
 */
export function TranslateExercise({ exercise, draft, disabled, onChange }: TranslateExerciseProps) {
  const source = readJsonString(exercise.content_json, "source_sentence") || exercise.prompt;
  const wordBank = exercise.options_json
    ? readJsonStringArray(exercise.options_json, "word_bank")
    : [];
  const selected = draft?.tokens ?? [];
  const remaining = remainingBankTokens(wordBank, selected);
  const dragPayloadRef = useRef<DragPayload | null>(null);
  const draggedRef = useRef(false);
  const [activeDropZone, setActiveDropZone] = useState<DropZone | null>(null);

  const commitTokens = (tokens: string[]) => {
    onChange({ type: "translate", tokens });
  };

  const addToken = (token: string) => {
    commitTokens([...selected, token]);
  };

  const removeToken = (index: number) => {
    commitTokens(selected.filter((_, tokenIndex) => tokenIndex !== index));
  };

  const parsePayload = (event: DragEvent<HTMLElement>): DragPayload | null => {
    const stored = dragPayloadRef.current;
    if (stored) {
      return stored;
    }
    const raw = event.dataTransfer.getData(DRAG_MIME) || event.dataTransfer.getData("text/plain");
    if (!raw) {
      return null;
    }
    try {
      const parsed = JSON.parse(raw) as DragPayload;
      if (
        (parsed.source === "bank" || parsed.source === "answer") &&
        Number.isInteger(parsed.index)
      ) {
        return parsed;
      }
    } catch {
      return null;
    }
    return null;
  };

  const startDrag = (event: DragEvent<HTMLButtonElement>, payload: DragPayload) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    draggedRef.current = true;
    dragPayloadRef.current = payload;
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData(DRAG_MIME, JSON.stringify(payload));
    event.dataTransfer.setData("text/plain", JSON.stringify(payload));
  };

  const endDrag = () => {
    dragPayloadRef.current = null;
    setActiveDropZone(null);
    window.setTimeout(() => {
      draggedRef.current = false;
    }, 0);
  };

  const allowDrop = (event: DragEvent<HTMLElement>, zone: DropZone) => {
    if (disabled) {
      return;
    }
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
    setActiveDropZone(zone);
  };

  const dropOnAnswer = (event: DragEvent<HTMLElement>, insertIndex: number) => {
    event.preventDefault();
    event.stopPropagation();
    setActiveDropZone(null);
    if (disabled) {
      return;
    }
    const payload = parsePayload(event);
    if (!payload) {
      return;
    }
    if (payload.source === "bank") {
      const token = remaining[payload.index];
      if (!token) {
        return;
      }
      const next = [...selected];
      next.splice(insertIndex, 0, token);
      commitTokens(next);
      return;
    }
    commitTokens(reorderTokens(selected, payload.index, insertIndex));
  };

  const dropOnBank = (event: DragEvent<HTMLElement>) => {
    event.preventDefault();
    setActiveDropZone(null);
    if (disabled) {
      return;
    }
    const payload = parsePayload(event);
    if (!payload || payload.source !== "answer") {
      return;
    }
    removeToken(payload.index);
  };

  const answerZoneClass =
    activeDropZone === "answer"
      ? "min-h-16 rounded-2xl border-2 border-duo-blue bg-duo-nav-active px-3 py-3"
      : "min-h-16 rounded-2xl border-2 border-duo-border bg-duo-input px-3 py-3";
  const bankZoneClass =
    activeDropZone === "bank"
      ? "flex min-h-16 flex-wrap justify-center gap-2 rounded-2xl border-2 border-duo-blue bg-duo-nav-active p-3"
      : "flex min-h-16 flex-wrap justify-center gap-2 rounded-2xl border-2 border-transparent p-3";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-duo-text sm:text-3xl">{source}</h1>
      <div
        role="group"
        aria-label="Answer"
        className={answerZoneClass}
        onDragOver={(event) => allowDrop(event, "answer")}
        onDragLeave={() => setActiveDropZone((current) => (current === "answer" ? null : current))}
        onDrop={(event) => dropOnAnswer(event, selected.length)}
      >
        <div className="flex flex-wrap gap-2">
          {selected.map((token, index) => (
            <button
              key={`${token}-${index}`}
              type="button"
              draggable={!disabled}
              disabled={disabled}
              onDragStart={(event) => startDrag(event, { source: "answer", index })}
              onDragEnd={endDrag}
              onDragOver={(event) => allowDrop(event, "answer")}
              onDrop={(event) => dropOnAnswer(event, index)}
              onClick={() => {
                if (draggedRef.current) {
                  return;
                }
                removeToken(index);
              }}
              className={`${TILE_CLASS} cursor-grab active:cursor-grabbing`}
            >
              {token}
            </button>
          ))}
        </div>
      </div>
      <div
        role="group"
        aria-label="Word bank"
        className={bankZoneClass}
        onDragOver={(event) => allowDrop(event, "bank")}
        onDragLeave={() => setActiveDropZone((current) => (current === "bank" ? null : current))}
        onDrop={dropOnBank}
      >
        {remaining.map((token, index) => (
          <button
            key={`${token}-${index}`}
            type="button"
            draggable={!disabled}
            disabled={disabled}
            onDragStart={(event) => startDrag(event, { source: "bank", index })}
            onDragEnd={endDrag}
            onClick={() => {
              if (draggedRef.current) {
                return;
              }
              addToken(token);
            }}
            className={`${TILE_CLASS} cursor-grab active:cursor-grabbing`}
          >
            {token}
          </button>
        ))}
      </div>
    </div>
  );
}
