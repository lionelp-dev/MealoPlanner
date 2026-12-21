import { create } from 'zustand';

type CopiedDay = { workspaceId: number; ids: number[] };

export interface MealPlanClipboardState {
  copiedDayPlannedMeals: CopiedDay | null;
}

export interface MealPlanClipboardActions {
  setCopiedDayPlannedMeals: (dayPlannedMeals: CopiedDay | null) => void;
  clearCopiedDayPlannedMeals: () => void;
}

const initialState: MealPlanClipboardState = {
  copiedDayPlannedMeals: null,
};

export const useMealPlanClipboardStore = create<
  MealPlanClipboardState & MealPlanClipboardActions
>((set) => ({
  ...initialState,

  setCopiedDayPlannedMeals: (dayPlannedMeals) =>
    set({ copiedDayPlannedMeals: dayPlannedMeals }),

  clearCopiedDayPlannedMeals: () => set({ copiedDayPlannedMeals: null }),
}));
