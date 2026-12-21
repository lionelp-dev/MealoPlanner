<?php

namespace App\Actions\Recipes;

use App\Data\Requests\Recipe\Entities\IngredientRequestData;
use App\Models\Ingredient;
use App\Models\Recipe;

class RecipeSyncIngredientsAction
{
    /**
     * @param  array<IngredientRequestData>  $ingredientsData
     */
    public function __invoke(Recipe $recipe, array $ingredientsData): void
    {
        if (! $recipe->user) {
            throw new \RuntimeException('Recipe must have a user to sync ingredients');
        }

        $recipeIngredient = collect($ingredientsData)->flatMap(function (
            IngredientRequestData $ingredientRequestData,
        ) use ($recipe) {
            $ingredient = Ingredient::query()->firstOrCreate(
                [
                    'name' => $ingredientRequestData->name,
                    'user_id' => $recipe->user->id,
                ],
                [
                    'category_id' => $ingredientRequestData->category_id,
                ],
            );

            if ($ingredient->category_id !== $ingredientRequestData->category_id) {
                $ingredient->update(['category_id' => $ingredientRequestData->category_id]);
            }

            return [
                $ingredient->id => [
                    'quantity' => $ingredientRequestData->quantity,
                    'unit' => $ingredientRequestData->unit,
                ],
            ];
        });

        $recipe->ingredients()->sync($recipeIngredient);
    }
}
