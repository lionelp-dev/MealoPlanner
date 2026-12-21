import { useMealPlanClipboardStore } from './stores/meal-plan-clipboard';
import { useMealPlanDialogStore } from './stores/meal-plan-dialog';
import {
  MealTimeResource,
  RecipeResource,
  TagResource,
} from '@/app/data/resources/recipe/types';
import { createGenericContext } from '@/app/hooks/use-generic-context';
import { useWorkspaceRefresh } from '@/app/hooks/use-workspace-refresh';
import { useRecipeMultiSelectStore } from '@/app/stores/recipe-multi-select';
import { PaginatedCollection, SharedData } from '@/types';
import { PlannedMeal } from '@/types';
import { WorkspaceData } from '@/types';
import { usePage, usePoll } from '@inertiajs/react';
import { useEffect } from 'react';
import { PropsWithChildren, useMemo } from 'react';

type PageProps = SharedData & {
  active_workspace_id: number;
  weekStart: string;
  mealTimes: MealTimeResource[];
  plannedMeals: Array<PlannedMeal>;
  plannedMealImages: Record<string, string>;
  recipes: PaginatedCollection<RecipeResource>;
  workspace_data: WorkspaceData;
  tags: TagResource[];
  can: import('@/types/generated').PlannedMealPermissionsData;
};

export const {
  Provider: PlannedMealsProvider,
  useContextValue: usePlannedMealsContextValue,
} = createGenericContext<PageProps & { url: string }>();

export function MealPlanningInertiaAdapter({ children }: PropsWithChildren) {
  const url = usePage().url;
  const pageProps = usePage<PageProps>().props;
  useWorkspaceRefresh(pageProps.active_workspace_id, pageProps.workspace_data);
  const data = useMemo(() => ({ ...pageProps, url }), [pageProps, url]);

  useEffect(() => {
    const clipboard = useMealPlanClipboardStore.getState();
    if (
      !data.can.copy_planned_meal ||
      clipboard.copiedDayPlannedMeals?.workspaceId !== data.active_workspace_id
    )
      clipboard.clearCopiedDayPlannedMeals();
    useMealPlanDialogStore.getState().resetState();
    useRecipeMultiSelectStore.getState().resetStore();
  }, [
    data.active_workspace_id,
    data.can.create_planned_meal,
    data.can.copy_planned_meal,
  ]);
  usePoll(3000, {
    only: ['plannedMeals', 'plannedMealImages', 'active_workspace_id', 'can'],
  });

  return (
    <PlannedMealsProvider
      key={JSON.stringify([
        data.active_workspace_id,
        data.workspace_data.workspaces.map((w) => [w.id, w.can]),
        data.can,
      ])}
      data={data}
    >
      {children}
    </PlannedMealsProvider>
  );
}
