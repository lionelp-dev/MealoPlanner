<?php

namespace App\Jobs;

use App\Actions\Recipes\RecipesGenerationAction;
use App\Actions\Recipes\RecipesGenerationJobState;
use App\Data\Requests\Recipe\RecipesGenerationRequestData;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Throwable;

class RecipesGenerationJob implements ShouldQueue
{
    public const QUEUE = 'recipes-ai-generation';

    public int $timeout = 300;

    public int $tries = 3;

    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public function __construct(
        public string $recipesGenerationId,
        public int $userId,
        public RecipesGenerationRequestData $recipesGenerationRequestData,
    ) {}

    public function handle(
        RecipesGenerationAction $recipesGenerationAction,
        RecipesGenerationJobState $recipesGenerationJobState,
    ): void {
        $recipesGenerationJobState->markProcessing($this->recipesGenerationId, $this->userId);

        if (! User::query()->whereKey($this->userId)->exists()) {
            throw new \RuntimeException('The user for the recipe generation job no longer exists.');
        }

        $recipesGenerationJobState->complete(
            $this->recipesGenerationId,
            $this->userId,
            $recipesGenerationAction->execute($this->recipesGenerationRequestData, $this->userId),
        );
    }

    public function failed(Throwable $exception): void
    {
        app(RecipesGenerationJobState::class)->fail($this->recipesGenerationId, $this->userId);

        Log::error('Queued recipe generation failed.', [
            'recipes_generation_id' => $this->recipesGenerationId,
            'user_id' => $this->userId,
            'error' => $exception::class,
        ]);
    }
}
