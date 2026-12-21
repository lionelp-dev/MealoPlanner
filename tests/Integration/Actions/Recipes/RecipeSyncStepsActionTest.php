<?php

namespace Tests\Integration\Actions\Recipes;

use App\Actions\Recipes\RecipeSyncStepsAction;
use App\Data\Requests\Recipe\Entities\StepRequestData;

test('replaces the recipe steps in the requested order', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeContext();
    $steps = [new StepRequestData(1, 'Chop the leeks'), new StepRequestData(2, 'Simmer for ten minutes')];
    expect($this->recipe->steps()->pluck('description')->all())->not->toContain('Chop the leeks');

    app(RecipeSyncStepsAction::class)($this->recipe, $steps);

    expect($this->recipe->steps()->orderBy('order')->pluck('description', 'order')->all())->toBe([
        1 => 'Chop the leeks',
        2 => 'Simmer for ten minutes',
    ]);
});
