import { recipeDiscoveryDietOptions } from '../../../constants/recipe-discovery-options';
import { RecipeDiscoveryBadge } from './recipe-discovery-badge';
import type { MealTimeResource } from '@/app/data/resources/recipe/types';
import { Settings2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function RecipeDiscoveryCriteriaSummary({
  diet,
  mealTimes,
  disabled,
  onRefine,
}: {
  diet: string | null;
  mealTimes: readonly MealTimeResource[];
  disabled: boolean;
  onRefine: () => void;
}) {
  const { t } = useTranslation();
  const option = recipeDiscoveryDietOptions.find((item) => item.value === diet);
  const dietLabel = option ? t(option.translationKey) : diet;
  return (
    <>
      <div className="flex items-center">
        <button
          type="button"
          onClick={onRefine}
          disabled={disabled}
          className="btn w-fit gap-2 btn-soft btn-md btn-secondary"
        >
          <Settings2 size={16} /> {t('recipes.discovery.actions.refine')}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {dietLabel && <RecipeDiscoveryBadge>{dietLabel}</RecipeDiscoveryBadge>}
        {mealTimes.map((mealTime) => (
          <RecipeDiscoveryBadge key={mealTime.id}>
            {mealTime.name}
          </RecipeDiscoveryBadge>
        ))}
      </div>
    </>
  );
}
