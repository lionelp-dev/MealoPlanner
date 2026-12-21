<?php

namespace App\Actions\Recipes;

use App\Data\Requests\Recipe\RecipeAIGeneratedStoreRequestData;
use App\Data\Requests\Recipe\RecipeStoreRequestData;
use App\Models\Recipe;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class RecipeStoreAction
{
    public function __construct(
        private RecipeSyncIngredientsAction $recipeSyncIngredientsAction,
        private RecipeSyncTagsAction $recipeSyncTagsAction,
        private RecipeSyncMealTimesAction $recipeSyncMealTimesAction,
        private RecipeSyncStepsAction $recipeSyncStepsAction,
        private RecipeUploadImageAction $recipeUploadImageAction,
    ) {}

    /**
     * Create a new recipe with all relations.
     */
    public function execute(User $user, RecipeStoreRequestData $recipeStoreRequestData): Recipe
    {
        return DB::transaction(function () use ($user, $recipeStoreRequestData): Recipe {
            $recipe = Recipe::query()->create([
                'user_id' => $user->id,
                ...$recipeStoreRequestData
                    ->except('meal_times', 'ingredients', 'steps', 'tags', 'image', 'image_data_url')
                    ->transform(),
            ]);

            ($this->recipeSyncIngredientsAction)($recipe, $recipeStoreRequestData->ingredients);

            ($this->recipeSyncTagsAction)($recipe, $recipeStoreRequestData->tags);

            ($this->recipeSyncMealTimesAction)($recipe, $recipeStoreRequestData->meal_times);

            ($this->recipeSyncStepsAction)($recipe, $recipeStoreRequestData->steps);

            if ($recipeStoreRequestData->image) {
                ($this->recipeUploadImageAction)($recipe, $recipeStoreRequestData->image);
                $recipe->refresh();
            } elseif (
                $recipeStoreRequestData instanceof RecipeAIGeneratedStoreRequestData &&
                $recipeStoreRequestData->image_data_url !== null
            ) {
                $this->recipeUploadImageAction->fromDataUrl($recipe, $recipeStoreRequestData->image_data_url);
                $recipe->refresh();
            }

            return $recipe;
        });
    }
}
