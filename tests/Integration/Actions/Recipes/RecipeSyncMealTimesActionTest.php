<?php

namespace Tests\Integration\Actions\Recipes;

use App\Actions\Recipes\RecipeSyncMealTimesAction;
use App\Data\Requests\Recipe\Entities\MealTimeRequestData;
use App\Models\MealTime;

test('replaces the previous meal time with a different one', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeContext();
    $original = $this->mealTime;
    $replacement = MealTime::query()->whereKeyNot($original->id)->firstOrFail();
    $this->recipe->mealTimes()->sync([$original->id]);

    $mealTimes = [MealTimeRequestData::from($replacement)];
    app(RecipeSyncMealTimesAction::class)($this->recipe, $mealTimes);

    expect($this->recipe->mealTimes()->pluck('meal_times.id')->all())->toBe([$replacement->id]);
});
