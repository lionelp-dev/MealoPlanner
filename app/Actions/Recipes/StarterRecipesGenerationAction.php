<?php

namespace App\Actions\Recipes;

use App\Clients\Ai\StarterRecipesClient;
use App\Data\Requests\Recipe\RecipeAIGeneratedStoreRequestData;
use App\Data\Requests\Recipe\StarterRecipesRequestData;
use Illuminate\Support\Arr;
use UnexpectedValueException;

class StarterRecipesGenerationAction
{
    public function __construct(private readonly StarterRecipesClient $starterRecipesClient) {}

    /**
     * @return list<RecipeAIGeneratedStoreRequestData>
     */
    public function execute(StarterRecipesRequestData $starterRecipesRequestData, int $userId): array
    {
        $response = $this->starterRecipesClient->execute($starterRecipesRequestData, $userId);
        $recipes = Arr::array($response, 'recipes');
        if (! array_is_list($recipes) || count($recipes) !== $starterRecipesRequestData->count) {
            throw new UnexpectedValueException('Incomplete starter recipe batch.');
        }

        $starterRecipesGenerated = [];

        foreach ($recipes as $recipe) {
            if (! is_array($recipe) || empty($recipe['image_data_url'])) {
                throw new UnexpectedValueException('Expected a recipe object.');
            }

            $starterRecipesGenerated[] = RecipeAIGeneratedStoreRequestData::validateAndCreate($recipe);
        }

        return $starterRecipesGenerated;
    }
}
