import { useRecipesMultiSelectStore } from '../stores/use-recipes-multi-select-store';
import { ActiveRecipeFilters } from './active-recipe-filters';
import { RecipeListItem } from './recipe-list-item';
import { RecipesMultiSelectToolbar } from './recipes-multi-select-toolbar';
import { Typography } from '@/app/components/Typography';
import { RecipesFiltersPopover } from '@/app/components/recipes-filters-popover';
import RecipesSearch from '@/app/components/recipes-search';
import { StarterRecipesNotice } from '@/app/components/starter-recipes-notice';
import {
  MealTimeResource,
  RecipeResource,
  TagResource,
} from '@/app/data/resources/recipe/types';
import { useRecipesFiltersStore } from '@/app/stores/recipes-filters-store';
import { useRecipesSearchStore } from '@/app/stores/use-recipes-search-store';
import { InfiniteScroll } from '@inertiajs/react';
import { RotateCcw } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

type Props = {
  recipes: RecipeResource[];
  totalRecipes: number;
  tags: TagResource[];
  mealTimes: MealTimeResource[];
  selectedRecipeId: string | null;
  recentlyAddedRecipeId: string | null;
  isDiscovering: boolean;
  isGeneratingStarterRecipes: boolean;
  onSelectRecipe: (recipe: RecipeResource) => void;
};

export function RecipesBookPanel({
  recipes,
  totalRecipes,
  tags,
  mealTimes,
  selectedRecipeId,
  recentlyAddedRecipeId,
  isDiscovering,
  isGeneratingStarterRecipes,
  onSelectRecipe,
}: Props) {
  const { t } = useTranslation();
  const searchTerm = useRecipesSearchStore((state) => state.searchTerm);
  const resetSearch = useRecipesSearchStore((state) => state.reset);
  const clearAllFilters = useRecipesFiltersStore(
    (state) => state.clearAllFilters,
  );
  const activeFilters = useRecipesFiltersStore((state) => state.activeFilters);
  const isMultiSelectMode = useRecipesMultiSelectStore(
    (state) => state.isMultiSelectMode,
  );
  const selectedRecipeIds = useRecipesMultiSelectStore(
    (state) => state.selectedRecipeIds,
  );
  const toggleRecipeSelection = useRecipesMultiSelectStore(
    (state) => state.toggleRecipeSelection,
  );
  const startMultiSelect = useRecipesMultiSelectStore(
    (state) => state.startMultiSelect,
  );
  const selectedRecipeIdSet = useMemo(
    () => new Set(selectedRecipeIds),
    [selectedRecipeIds],
  );
  const isUnfilteredRecipeList =
    searchTerm.trim() === '' && activeFilters.length === 0;
  const hasRecipes = recipes.length > 0;

  return (
    <div className="flex min-h-0 flex-col overflow-hidden lg:col-start-1 lg:row-start-1">
      <div className="flex h-full min-h-0 min-w-0 flex-1 flex-col border-r border-base-300/60 bg-base-100">
        <div className="flex flex-col gap-2 border-b border-base-300/65 p-3.75 lg:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <Typography
              as="h2"
              variant="body-2xl"
              tone="secondary"
              className="flex items-center gap-2"
            >
              {t('recipes.index.bookTitle', 'My recipe book')}
              <span
                role="status"
                className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-base-secondary-200 px-1.5 text-xs font-medium tracking-normal text-secondary tabular-nums"
              >
                <span aria-hidden="true">{totalRecipes}</span>
                <span className="sr-only">
                  {t('recipes.index.results', { count: totalRecipes })}
                </span>
              </span>
            </Typography>
            {!isUnfilteredRecipeList && (
              <button
                type="button"
                className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-1.5 py-1 text-[13px] text-secondary hover:underline"
                onClick={() => {
                  clearAllFilters();
                  resetSearch();
                }}
              >
                <RotateCcw size={14} aria-hidden="true" />
                {t('common.buttons.reset', 'Reset')}
              </button>
            )}
          </div>
          <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2.5">
            <RecipesSearch className="min-w-0 bg-base-secondary-100 [&_input]:placeholder:text-[oklch(51.2%_0.042_249)] dark:[&_input]:placeholder:text-secondary [&_svg]:text-[oklch(51.2%_0.042_249)] dark:[&_svg]:text-secondary" />
            <RecipesFiltersPopover
              tags={tags}
              showReset
              label={t('recipes.index.filters', 'Filters')}
              compact
              className="min-w-0 rounded-full border-base-secondary-300"
            />
          </div>
        </div>
        <ActiveRecipeFilters mealTimes={mealTimes} />

        <div className="overflow-y-auto">
          <div className="shrink-0 px-3 py-3 lg:px-6">
            <InfiniteScroll data="recipes">
              {!hasRecipes ? (
                isUnfilteredRecipeList && isGeneratingStarterRecipes ? (
                  <StarterRecipesNotice />
                ) : (
                  <div className="rounded-xl border border-dashed border-base-secondary-300 px-5 py-10 text-center text-sm text-base-content/60">
                    {isUnfilteredRecipeList
                      ? t('recipes.index.empty', 'No recipes yet.')
                      : t('recipes.index.results', { count: 0 })}
                  </div>
                )
              ) : (
                <div className="flex flex-col gap-2.75">
                  {recipes.map((recipe) => (
                    <RecipeListItem
                      key={recipe.id}
                      recipe={recipe}
                      isSelected={selectedRecipeId === recipe.id}
                      isRecentlyAdded={recentlyAddedRecipeId === recipe.id}
                      isMultiSelectMode={isMultiSelectMode}
                      isChecked={selectedRecipeIdSet.has(recipe.id)}
                      onActivate={() => onSelectRecipe(recipe)}
                      onToggleSelection={() => toggleRecipeSelection(recipe.id)}
                      onStartMultiSelect={() => startMultiSelect(recipe.id)}
                    />
                  ))}
                </div>
              )}
              {hasRecipes && isGeneratingStarterRecipes && (
                <StarterRecipesNotice variant="inline" />
              )}
            </InfiniteScroll>
          </div>
        </div>

        {!isDiscovering && isMultiSelectMode && (
          <footer className="border-secondary-300/60 -mx-3 shrink-0 border-t bg-base-secondary-100 lg:-mx-5">
            <RecipesMultiSelectToolbar />
          </footer>
        )}
      </div>
    </div>
  );
}
