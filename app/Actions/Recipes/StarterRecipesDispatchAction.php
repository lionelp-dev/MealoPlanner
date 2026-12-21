<?php

namespace App\Actions\Recipes;

use App\Data\Requests\Recipe\StarterRecipesRequestData;
use App\Enums\MealTimeEnum;
use App\Jobs\StarterRecipesGenerationJob;
use App\Models\MealTime;
use App\Models\User;
use Illuminate\Support\Facades\Bus;

class StarterRecipesDispatchAction
{
    public const RECIPES_PER_MEAL_TIME = 10;

    public function execute(User $user, int $recipesPerMealTime = self::RECIPES_PER_MEAL_TIME): void
    {
        $mealTimes = MealTime::query()
            ->orderBy('id')
            ->get(['slug']);

        if ($mealTimes->isEmpty()) {
            return;
        }

        $jobs = [];

        foreach ($mealTimes as $mealTime) {
            $starterRecipesRequestData = new StarterRecipesRequestData(
                meal_time: MealTimeEnum::from($mealTime->slug),
                count: $recipesPerMealTime,
            );

            $jobs[] = (new StarterRecipesGenerationJob($user->id, $starterRecipesRequestData))->afterCommit();
        }

        Bus::chain($jobs)->onQueue(StarterRecipesGenerationJob::QUEUE)->dispatch();
    }
}
