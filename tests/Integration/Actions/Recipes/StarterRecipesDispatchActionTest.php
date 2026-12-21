<?php

namespace Tests\Integration\Actions\Recipes;

use App\Actions\Recipes\StarterRecipesDispatchAction;
use App\Jobs\StarterRecipesGenerationJob;
use App\Models\MealTime;
use Illuminate\Support\Facades\Bus;
use Illuminate\Support\Facades\DB;

use function Tests\createUserWithWorkspace;

describe('StarterRecipesDispatchAction', function () {
    beforeEach(fn () => Bus::fake());

    test('dispatches one chained AI recipe generation job per meal time', function () {
        /** @var \Tests\TestCase $this */
        $user = createUserWithWorkspace();

        app(StarterRecipesDispatchAction::class)->execute($user);

        Bus::assertChained(array_fill(0, MealTime::query()->count(), StarterRecipesGenerationJob::class));

        Bus::assertDispatched(
            StarterRecipesGenerationJob::class,
            fn (
                StarterRecipesGenerationJob $starterRecipesGenerationJob,
            ): bool => $starterRecipesGenerationJob->userId === $user->id,
        );
    });

    test('does nothing when no meal times exist', function () {
        /** @var \Tests\TestCase $this */
        // Remove pivot references first — recipe_meal_time restricts meal-time deletion.
        DB::table('recipe_meal_time')->delete();
        MealTime::query()->delete();

        app(StarterRecipesDispatchAction::class)->execute(createUserWithWorkspace());

        Bus::assertNothingDispatched();
    });
});
