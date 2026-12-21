import { usePlannedMealsContextValue } from '../inertia.adapter';
import mealPlanning from '@/routes/meal-planning';
import { SharedData } from '@/types';
import { router } from '@inertiajs/react';

export const mealMutationProps = [
  'plannedMeals',
  'plannedMealImages',
  'active_workspace_id',
  'flash',
  'can',
];

export function useMealPlanActions() {
  const { active_workspace_id, can } = usePlannedMealsContextValue();
  const options = {
    preserveScroll: true,
    only: mealMutationProps,
    headers: { 'X-Workspace-Id': String(active_workspace_id) },
  };
  const copyMeals = (ids: number[], date: string, onSuccess: () => void) => {
    if (!can.copy_planned_meal) return;
    router.post(
      mealPlanning.copy.url(),
      { planned_meals: ids, planned_date: date },
      {
        ...options,
        onSuccess: (page) => {
          if (!(page.props as Partial<SharedData>).flash?.error) onSuccess();
        },
      },
    );
  };
  const planMeals = async ({
    meals,
    onSuccess,
  }: {
    meals: {
      recipe_id: string;
      meal_time_id: number;
      planned_date: string;
      serving_size: number;
    }[];
    onSuccess?: () => void;
  }) => {
    if (!can.create_planned_meal) return;
    router.post(
      mealPlanning.store.url(),
      { planned_meals: meals },
      {
        preserveState: true,
        preserveUrl: true,

        ...options,
        onSuccess: (page) => {
          if ((page.props as Partial<SharedData>).flash?.error) return;
          onSuccess?.();
        },
      },
    );
  };

  const unplanMeals = (ids: number[]) => {
    if (!can.delete_planned_meal) return;
    router.delete(mealPlanning.destroy.url(), {
      data: { planned_meals: ids },
      preserveUrl: true,
      preserveState: true,

      ...options,
    });
  };

  return {
    copyMeals,
    planMeals,
    unplanMeals,
  };
}
