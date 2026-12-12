import type { LearnerStats } from "@/types/stats";

export type ExerciseType =
  "multiple_choice" | "translate" | "match_pairs" | "fill_blank" | "type_answer";

export type SessionStatus = "in_progress" | "completed" | "failed" | "abandoned";

export type LessonPlayerState =
  | "loading"
  | "ready"
  | "submitting"
  | "feedback_correct"
  | "feedback_incorrect"
  | "completed"
  | "failed"
  | "error";

export type SessionExercise = {
  id: number;
  code: string;
  exercise_type: ExerciseType;
  prompt: string;
  instruction: string;
  explanation: string | null;
  options_json: Record<string, unknown> | null;
  content_json: Record<string, unknown>;
  order_index: number;
};

export type LessonSessionState = {
  id: number;
  lesson_id: number;
  status: SessionStatus;
  current_exercise_index: number;
  correct_count: number;
  mistakes_count: number;
  xp_awarded: number;
  hearts: number;
  max_hearts: number;
};

export type SessionAttempt = {
  exercise_id: number;
  request_id: string;
  submitted_answer_json: Record<string, unknown>;
  is_correct: boolean;
};

export type SessionResponse = {
  session: LessonSessionState;
  lesson_title: string;
  skill_title: string;
  exercises: SessionExercise[];
  attempts: SessionAttempt[];
};

export type AnswerResult = {
  is_correct: boolean;
  correct_answer_display: string;
  explanation: string | null;
  hearts_remaining: number;
  max_hearts: number;
  session_status: SessionStatus;
  current_exercise_index: number;
  correct_count: number;
  mistakes_count: number;
};

export type SkillProgressSummary = {
  skill_id: number;
  skill_code: string;
  completed_lessons: number;
  total_lessons: number;
  crowns: number;
  is_completed: boolean;
};

export type CompleteResult = {
  session_status: SessionStatus;
  xp_awarded: number;
  is_replay: boolean;
  accuracy_percent: number;
  stats: LearnerStats;
  skill_progress: SkillProgressSummary;
};

export type MultipleChoiceDraft = { type: "multiple_choice"; choiceId: string };
export type TranslateDraft = { type: "translate"; tokens: string[] };
export type MatchPairsDraft = { type: "match_pairs"; pairs: Record<string, string> };
export type FillBlankDraft = { type: "fill_blank"; answer: string };
export type TypeAnswerDraft = { type: "type_answer"; text: string };

export type ExerciseDraft =
  MultipleChoiceDraft | TranslateDraft | MatchPairsDraft | FillBlankDraft | TypeAnswerDraft;
