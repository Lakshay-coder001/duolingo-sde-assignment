import { create } from "zustand";

import type { CoursePathResponse } from "@/types/course";

type StatsPopoverId = "streak" | "hearts" | "gems" | "course" | null;

type UiStoreState = {
  isHealthRefreshing: boolean;
  openStatsPopover: StatsPopoverId;
  openSkillId: number | null;
  learnerRevision: number;
  cachedCoursePath: CoursePathResponse | null;
  isResetDialogOpen: boolean;
};

type UiStoreActions = {
  /** Mark the Stage 1 health panel as refreshing without storing backend stats. */
  setHealthRefreshing: (isHealthRefreshing: boolean) => void;
  /** Toggle one header stats popover; opening one closes the others. */
  toggleStatsPopover: (popoverId: Exclude<StatsPopoverId, null>) => void;
  /** Close every header stats popover. */
  closeStatsPopover: () => void;
  /** Open or close the learning-path skill popover by skill id. */
  setOpenSkillId: (skillId: number | null) => void;
  /** Ask stats, daily-goal, and path widgets to refetch authoritative backend data. */
  bumpLearnerRevision: () => void;
  /**
   * Cache the last successful course-path payload so `/learn` can fade the
   * previous path back in on route return while a fresh API refresh continues.
   */
  setCachedCoursePath: (path: CoursePathResponse | null) => void;
  /** Open the shared reset-demo-progress confirmation dialog. */
  openResetDialog: () => void;
  /** Close the reset-demo-progress confirmation dialog. */
  closeResetDialog: () => void;
};

/**
 * Transient client/UI state only. XP, hearts, streak, and progress stay on the backend.
 * `cachedCoursePath` is a display cache for route transitions, not an authority store.
 */
export const useUiStore = create<UiStoreState & UiStoreActions>((set, get) => ({
  isHealthRefreshing: false,
  openStatsPopover: null,
  openSkillId: null,
  learnerRevision: 0,
  cachedCoursePath: null,
  isResetDialogOpen: false,
  setHealthRefreshing: (isHealthRefreshing: boolean) => {
    set({ isHealthRefreshing });
  },
  toggleStatsPopover: (popoverId: Exclude<StatsPopoverId, null>) => {
    const current = get().openStatsPopover;
    set({
      openStatsPopover: current === popoverId ? null : popoverId,
      openSkillId: null,
    });
  },
  closeStatsPopover: () => {
    set({ openStatsPopover: null });
  },
  setOpenSkillId: (skillId: number | null) => {
    set({
      openSkillId: skillId,
      openStatsPopover: skillId === null ? get().openStatsPopover : null,
    });
  },
  bumpLearnerRevision: () => {
    set({ learnerRevision: get().learnerRevision + 1 });
  },
  setCachedCoursePath: (cachedCoursePath: CoursePathResponse | null) => {
    set({ cachedCoursePath });
  },
  openResetDialog: () => {
    set({ isResetDialogOpen: true });
  },
  closeResetDialog: () => {
    set({ isResetDialogOpen: false });
  },
}));
