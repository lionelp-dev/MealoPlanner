<?php

namespace App\Actions\Recipes;

use App\Ai\Agents\RecipePrefillAgent;
use App\Data\Requests\Recipe\RecipeAIGeneratedStoreRequestData;
use App\Models\IngredientCategory;
use App\Models\MealTime;
use Illuminate\Support\Facades\Validator;
use Laravel\Ai\Responses\StructuredAgentResponse;
use RuntimeException;

class RecipePrefillAction
{
    public function execute(string $prompt): RecipeAIGeneratedStoreRequestData
    {
        $categories = IngredientCategory::query()
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);
        $mealTimes = MealTime::query()
            ->orderBy('id')
            ->get(['id', 'name', 'slug']);

        $response = (new RecipePrefillAgent($categories->toJson(), $mealTimes->toJson()))->prompt(
            $prompt,
            provider: 'openrouter',
            timeout: 90,
        );

        if (! ($response instanceof StructuredAgentResponse)) {
            throw new RuntimeException('Invalid structured recipe response.');
        }

        $recipe = Validator::make($response->toArray(), [
            ...RecipeAIGeneratedStoreRequestData::rules(),
            'ingredients.*.name' => 'required|string|max:255',
            'ingredients.*.quantity' => 'required|numeric|min:0|max:10000',
            'ingredients.*.unit' => 'required|string|max:50',
            'ingredients.*.category_id' => 'required|integer|exists:ingredient_categories,id',
            'steps.*.order' => 'required|integer|min:1|max:100',
            'steps.*.description' => 'required|string|max:1000',
            'tags.*.name' => 'required|string|max:100',
            'meal_times.*' => 'required|string|distinct|exists:meal_times,slug',
        ])->validate();

        /** @var list<string> $validatedMealTimes */
        $validatedMealTimes = $recipe['meal_times'];
        $recipe['meal_times'] = collect($validatedMealTimes)
            ->map(function (string $slug) use ($mealTimes): array {
                $mealTime = $mealTimes->firstWhere('slug', $slug);
                if ($mealTime === null) {
                    throw new RuntimeException('Unknown meal time.');
                }

                return ['id' => $mealTime->id, 'slug' => $mealTime->slug];
            })
            ->all();

        return RecipeAIGeneratedStoreRequestData::validateAndCreate($recipe);
    }
}
