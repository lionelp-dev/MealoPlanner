import { useRecipeDiscovery } from '../../hooks/use-recipe-discovery';
import { useRecipeDiscoveryCriteriaForm } from '../../hooks/use-recipe-discovery-criteria-form';
import { RecipeDiscoveryCriteriaScreen } from './recipe-discovery-criteria-screen';
import { RecipeDiscoveryResultScreen } from './recipe-discovery-result-screen';

type Props = {
  visible: boolean;
  onRecipeSaved: (recipeId: string) => void;
  onDirtyChange: (isDirty: boolean) => void;
};

export function RecipeDiscoveryPanel({
  visible,
  onDirtyChange,
  onRecipeSaved,
}: Props) {
  const recipeDiscovery = useRecipeDiscovery({ onRecipeSaved });
  const recipeDiscoveryForm = useRecipeDiscoveryCriteriaForm({
    onSubmit: recipeDiscovery.actions.generateRecipes,
    onDirtyChange,
  });

  return (
    <div
      className={
        visible
          ? 'absolute inset-0 z-20 flex min-h-0 flex-col bg-base-100 shadow-2xl lg:contents'
          : 'hidden'
      }
    >
      {recipeDiscovery.recipe && recipeDiscovery.criteria ? (
        <RecipeDiscoveryResultScreen
          recipe={recipeDiscovery.recipe}
          criteria={recipeDiscovery.criteria}
          isSaving={recipeDiscovery.isSaving}
          actions={recipeDiscovery.actions}
        />
      ) : (
        <RecipeDiscoveryCriteriaScreen
          form={recipeDiscoveryForm}
          isLoading={recipeDiscovery.isLoading}
        />
      )}
    </div>
  );
}
