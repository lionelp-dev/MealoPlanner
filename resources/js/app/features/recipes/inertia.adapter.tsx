import type { GeneratedRecipeResource } from '@/app/data/requests/recipe/types';
import type {
  IngredientResource,
  IngredientCategoryResource,
  MealTimeResource,
  RecipeResource,
  TagResource,
} from '@/app/data/resources/recipe/types';
import { createGenericContext } from '@/app/hooks/use-generic-context';
import type { SharedData, PaginatedCollection } from '@/types';
import { usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';

type PageProps = SharedData &
  Partial<{
    recipe: RecipeResource;
    selected_recipe: RecipeResource | null;
    recipes:
      | PaginatedCollection<RecipeResource>
      | { data: RecipeResource[]; total: number };
    tags: TagResource[];
    meal_times: MealTimeResource[];
    ingredient_categories: IngredientCategoryResource[];
    tags_search_results: {
      data: TagResource[];
    };
    ingredients_search_results: {
      data: IngredientResource[];
    };
    generated_recipe: GeneratedRecipeResource;
    generated_image_data_url: string | null;
  }>;

export const {
  Provider: RecipesProvider,
  useContextValue: useRecipesContextValue,
} = createGenericContext<ReturnType<typeof normalizeRecipesPage>>();

export function RecipesInertiaAdapter({ children }: PropsWithChildren) {
  const { props, url } = usePage<PageProps>();
  const data = normalizeRecipesPage(props, url);
  return <RecipesProvider data={data}>{children}</RecipesProvider>;
}

function normalizeRecipesPage(props: PageProps, url: string) {
  return {
    ...props,
    url,
    recipeItems: props.recipes?.data ?? [],
    mealTimes: props.meal_times ?? [],
    tags: props.tags ?? [],
    selectedRecipe: props.selected_recipe ?? null,
    isGeneratingStarterRecipes: Boolean(props.starterRecipes?.generating),
  };
}
