<?php

namespace App\Clients\Ai;

use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

final class RecipesGenerationClient
{
    /** @param  array<string, mixed>  $payload */
    public function generate(array $payload): Response
    {
        return match (config('services.ai.recipe_discovery_source')) {
            'read' => Http::aiService()
                ->timeout(90)
                ->post('/recipes/book', ['count' => 20]),
            'generate' => Http::aiService()->timeout(180)->post('/recipes/generate', $payload),
            default => throw new \InvalidArgumentException('Invalid recipe discovery source.'),
        };
    }
}
