<?php

namespace Tests\Feature\Recipe;

use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeContext();
    $this->setUpOtherRecipeContext();
    $this->setUpOtherUserRecipeContext();
    $this->recipe->update(['name' => 'Planning soup', 'preparation_time' => 10, 'cooking_time' => 25]);
    $this->otherRecipe->update(['name' => 'Planning salad', 'preparation_time' => 40, 'cooking_time' => 5]);
    $this->otherRecipe->tags()->detach();
    $this->otherRecipe->mealTimes()->detach();
    $this->otherUserRecipe->update(['name' => 'Planning soup', 'preparation_time' => 10, 'cooking_time' => 25]);
    $this->actingAs($this->user);
});

test('filters personal recipes by name', function () {
    /** @var \Tests\TestCase $this */
    $this->get(route('meal-planning.index', ['search' => 'soup']))->assertInertia(
        fn (Assert $page) => $page->has('recipes.data', 1)->where('recipes.data.0.id', $this->recipe->id),
    );
});

test('filters personal recipes by tag', function () {
    /** @var \Tests\TestCase $this */
    $tag = $this->recipe->tags()->firstOrFail();

    $this->get(route('meal-planning.index', ['tags' => [$tag->id]]))->assertInertia(
        fn (Assert $page) => $page->has('recipes.data', 1)->where('recipes.data.0.id', $this->recipe->id),
    );
});

test('filters personal recipes by meal time', function () {
    /** @var \Tests\TestCase $this */
    $mealTime = $this->recipe->mealTimes()->firstOrFail();

    $this->get(route('meal-planning.index', ['meal_times' => [$mealTime->id]]))->assertInertia(
        fn (Assert $page) => $page->has('recipes.data', 1)->where('recipes.data.0.id', $this->recipe->id),
    );
});

test('filters personal recipes by preparation time', function () {
    /** @var \Tests\TestCase $this */
    $this->get(route('meal-planning.index', ['preparation_time' => '[0..15]']))->assertInertia(
        fn (Assert $page) => $page->has('recipes.data', 1)->where('recipes.data.0.id', $this->recipe->id),
    );
});

test('filters personal recipes by cooking time', function () {
    /** @var \Tests\TestCase $this */
    $this->get(route('meal-planning.index', ['cooking_time' => '[15..30]']))->assertInertia(
        fn (Assert $page) => $page->has('recipes.data', 1)->where('recipes.data.0.id', $this->recipe->id),
    );
});

test('combines name, preparation time and cooking time filters', function () {
    /** @var \Tests\TestCase $this */
    $this->get(
        route('meal-planning.index', [
            'search' => 'Planning',
            'preparation_time' => '[0..15]',
            'cooking_time' => '[15..30]',
        ]),
    )->assertInertia(fn (Assert $page) => $page->has('recipes.data', 1)->where('recipes.data.0.id', $this->recipe->id));
});

test('returns no recipes for an unknown name', function () {
    /** @var \Tests\TestCase $this */
    $this->get(route('meal-planning.index', ['search' => 'missing recipe']))->assertInertia(
        fn (Assert $page) => $page->has('recipes.data', 0),
    );
});

test('returns no recipes when none take over an hour to prepare', function () {
    /** @var \Tests\TestCase $this */
    $this->get(route('meal-planning.index', ['preparation_time' => '>60']))->assertInertia(
        fn (Assert $page) => $page->has('recipes.data', 0),
    );
});
