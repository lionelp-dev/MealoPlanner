import type { MealTimeResource } from '@/app/data/resources/recipe/types';
import { useRecipesFiltersStore } from '@/app/stores/recipes-filters-store';
import { useTranslation } from 'react-i18next';

export function ActiveRecipeFilters({
  mealTimes,
}: {
  mealTimes: MealTimeResource[];
}) {
  const { t } = useTranslation();
  const {
    activeFilters,
    mealTimeFilter,
    selectSingleFilter,
    clearFilterType,
    clearAllFilters,
  } = useRecipesFiltersStore();

  return (
    <div className="shrink-0 border-b border-base-300/65 px-3.75 py-3.5 lg:px-6">
      <div
        role="group"
        aria-label={t('recipes.index.filters', 'Filters')}
        className="flex min-w-0 gap-1.5 overflow-x-auto"
      >
        {[null, ...mealTimes].map((mealTime) => {
          const selected = mealTime
            ? mealTimeFilter?.value === String(mealTime.id)
            : activeFilters.length === 0;
          return (
            <button
              key={mealTime?.id ?? 'all'}
              type="button"
              aria-pressed={selected}
              title={
                mealTime
                  ? undefined
                  : t('recipes.index.clearFilters', 'Clear all')
              }
              onClick={() => {
                if (!mealTime) {
                  clearAllFilters();
                } else if (selected) {
                  clearFilterType('meal_time');
                } else {
                  selectSingleFilter({
                    type: 'meal_time',
                    value: String(mealTime.id),
                    label: mealTime.slug,
                  });
                }
              }}
              className="inline-flex h-8 shrink-0 grow cursor-pointer items-center justify-center gap-1 rounded-full border border-base-secondary-300 bg-base-100 px-1.5 text-xs whitespace-nowrap text-secondary transition-colors hover:bg-base-secondary-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-secondary aria-pressed:bg-base-secondary-200 aria-pressed:hover:bg-base-secondary-300"
            >
              {mealTime
                ? t(
                    `mealPlanning.dialog.filters.${mealTime.slug}`,
                    mealTime.name,
                  )
                : t('recipes.index.allRecipesFilter', 'All')}
            </button>
          );
        })}
      </div>
    </div>
  );
}
