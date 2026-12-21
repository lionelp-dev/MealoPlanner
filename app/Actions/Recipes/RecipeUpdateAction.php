<?php

namespace App\Actions\Recipes;

use App\Data\Requests\Recipe\RecipeUpdateRequestData;
use App\Models\Recipe;
use Illuminate\Support\Facades\DB;

class RecipeUpdateAction
{
    public function __construct(
        private RecipeSyncIngredientsAction $recipeSyncIngredientsAction,
        private RecipeSyncTagsAction $recipeSyncTagsAction,
        private RecipeSyncMealTimesAction $recipeSyncMealTimesAction,
        private RecipeSyncStepsAction $recipeSyncStepsAction,
        private RecipeUploadImageAction $recipeUploadImageAction,
        private RecipeImageDeleteAction $recipeImageDeleteAction,
    ) {}

    /**
     * Update an existing recipe with all relations.
     */
    public function execute(Recipe $recipe, RecipeUpdateRequestData $recipeUpdateRequestData): Recipe
    {
        DB::transaction(function () use ($recipe, $recipeUpdateRequestData) {
            $recipe->update([
                'name' => $recipeUpdateRequestData->name,
                'description' => $recipeUpdateRequestData->description,
                'serving_size' => $recipeUpdateRequestData->serving_size,
                'preparation_time' => $recipeUpdateRequestData->preparation_time,
                'cooking_time' => $recipeUpdateRequestData->cooking_time,
            ]);

            ($this->recipeSyncIngredientsAction)($recipe, $recipeUpdateRequestData->ingredients);
            ($this->recipeSyncTagsAction)($recipe, $recipeUpdateRequestData->tags);
            ($this->recipeSyncMealTimesAction)($recipe, $recipeUpdateRequestData->meal_times);
            ($this->recipeSyncStepsAction)($recipe, $recipeUpdateRequestData->steps);
        });

        if ($recipeUpdateRequestData->image) {
            ($this->recipeUploadImageAction)($recipe, $recipeUpdateRequestData->image);
        } elseif ($recipeUpdateRequestData->remove_image) {
            ($this->recipeImageDeleteAction)($recipe);
        }

        return $recipe;
    }
}
