<?php

namespace App\Jobs;

use App\Actions\Recipes\RecipeStoreAction;
use App\Actions\Recipes\StarterRecipesGenerationAction;
use App\Data\Requests\Recipe\StarterRecipesRequestData;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Throwable;

class StarterRecipesGenerationJob implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public const QUEUE = 'recipes-ai-generation';

    public int $timeout = 300;

    public int $tries = 3;

    public function __construct(public int $userId, public StarterRecipesRequestData $starterRecipesRequestData) {}

    public function handle(
        StarterRecipesGenerationAction $starterRecipesGenerationAction,
        RecipeStoreAction $recipeStoreAction,
    ): void {
        $user = User::query()->find($this->userId);
        $batch = [
            'user_id' => $this->userId,
            'meal_time' => $this->starterRecipesRequestData->meal_time->value,
        ];

        if (! $user || DB::table('starter_recipe_batches')->where($batch)->exists()) {
            return;
        }

        $recipes = $starterRecipesGenerationAction->execute($this->starterRecipesRequestData, $this->userId);
        /** @var list<string> $paths */
        $paths = [];

        try {
            DB::transaction(function () use ($batch, $recipes, $recipeStoreAction, $user, &$paths): void {
                // Claim this meal in the same transaction as its recipes, including concurrent retries.
                if (! DB::table('starter_recipe_batches')->insertOrIgnore($batch)) {
                    return;
                }

                foreach ($recipes as $recipeAIGeneratedStoreRequestData) {
                    $recipe = $recipeStoreAction->execute($user, $recipeAIGeneratedStoreRequestData);
                    if ($recipe->image_path) {
                        $paths[] = $recipe->image_path;
                    }
                }
            });
        } catch (Throwable $error) {
            if ($paths !== []) {
                Storage::disk('recipe_images')->delete($paths);
            }
            throw $error;
        }
    }
}
