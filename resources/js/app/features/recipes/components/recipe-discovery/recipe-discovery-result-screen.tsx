import { useRecipesContextValue } from '../../inertia.adapter';
import type { RecipeDiscoveryResultProps } from '../../types/recipe-discovery-presentation';
import { RecipeDiscoveryModeHeader } from './recipe-discovery-mode-header';
import { RecipeDiscoveryCriteriaSummary } from './result/recipe-discovery-criteria-summary';
import { RecipeDiscoveryRecipeActions } from './result/recipe-discovery-recipe-actions';
import { RecipeDiscoveryRecipeCard } from './result/recipe-discovery-recipe-card';

export function RecipeDiscoveryResultScreen({
  recipe,
  criteria,
  isSaving,
  actions,
}: RecipeDiscoveryResultProps) {
  const { mealTimes } = useRecipesContextValue();
  const selectedMealTimes = mealTimes.filter(({ slug }) =>
    criteria.mealTimes.includes(slug),
  );

  return (
    <section className="flex h-full min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-0 pb-4 sm:px-6 sm:pt-0 sm:pb-6 lg:col-start-2 lg:row-start-1 lg:px-10 lg:py-7">
      <RecipeDiscoveryModeHeader />
      <RecipeDiscoveryCriteriaSummary
        diet={criteria.diet}
        mealTimes={selectedMealTimes}
        disabled={isSaving}
        onRefine={actions.refineCriteria}
      />
      <RecipeDiscoveryRecipeCard recipe={recipe} mealTimes={selectedMealTimes}>
        <RecipeDiscoveryRecipeActions
          isSaving={isSaving}
          onSave={actions.saveRecipe}
          onSkip={actions.skipRecipe}
        />
      </RecipeDiscoveryRecipeCard>
    </section>
  );
}
