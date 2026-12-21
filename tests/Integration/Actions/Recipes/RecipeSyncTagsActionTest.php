<?php

namespace Tests\Integration\Actions\Recipes;

use App\Actions\Recipes\RecipeSyncTagsAction;
use App\Data\Requests\Recipe\Entities\TagRequestData;

test('replaces the recipe tags with the requested tags', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeContext();
    $tags = [new TagRequestData('Weeknight dinner'), new TagRequestData('Quick lunch')];
    expect($this->recipe->tags()->pluck('name')->all())->not->toContain('Weeknight dinner');

    app(RecipeSyncTagsAction::class)($this->recipe, $tags);

    expect($this->recipe->tags()->pluck('name')->all())->toEqualCanonicalizing(['Weeknight dinner', 'Quick lunch']);
});
