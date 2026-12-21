<?php

namespace App\Clients\Ai;

use App\Data\Requests\Recipe\StarterRecipesRequestData;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

final class StarterRecipesClient
{
    public function execute(StarterRecipesRequestData $starterRecipesRequestData, int $userId): Response
    {
        return match (config('services.ai.recipe_discovery_source')) {
            'read' => Http::aiService()
                ->timeout(90)
                ->post('/recipes/book', [
                    'meal_time' => $starterRecipesRequestData->meal_time->value,
                    'count' => $starterRecipesRequestData->count,
                ]),
            'generate' => Http::aiService()
                ->timeout(180)
                ->post('/recipes/generate', [
                    'count' => $starterRecipesRequestData->count,
                    'selected_meal_times' => [$starterRecipesRequestData->meal_time->value],
                    'user_id' => $userId,
                ]),
            default => throw new \InvalidArgumentException('Invalid recipe discovery source.'),
        };
    }
}
