<?php

namespace App\Clients\Ai;

use App\Data\Requests\Recipe\StarterRecipesRequestData;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;

final class StarterRecipesClient
{
    public function execute(StarterRecipesRequestData $starterRecipesRequestData): Response
    {
        /** @var array<string, mixed> $payload */
        $payload = $starterRecipesRequestData->toArray();

        return Http::aiService()->timeout(90)->post('/recipes/book', $payload);
    }
}
