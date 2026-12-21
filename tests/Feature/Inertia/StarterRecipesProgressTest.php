<?php

namespace Tests\Feature\Inertia;

use App\Actions\Recipes\StarterRecipesDispatchAction;
use App\Models\MealTime;
use App\Models\Recipe;
use Inertia\Testing\AssertableInertia as Assert;

test('reports the number of starter recipes still expected', function () {
    Recipe::factory()->create(['user_id' => $this->user->id]);
    $expected = MealTime::query()->count() * StarterRecipesDispatchAction::RECIPES_PER_MEAL_TIME;

    $this->actingAs($this->user)
        ->withSession(['starter_recipes_requested_at' => now()->toISOString()])
        ->get(route('recipes.index'))
        ->assertInertia(
            fn (Assert $page) => $page
                ->where('starterRecipes.generating', true)
                ->where('starterRecipes.count', $expected - 1),
        )
        ->assertSessionHas('starter_recipes_requested_at');
});

test('clears the starter recipe flag once the expected recipes exist', function () {
    $expected = MealTime::query()->count() * StarterRecipesDispatchAction::RECIPES_PER_MEAL_TIME;
    Recipe::factory()
        ->count($expected)
        ->create(['user_id' => $this->user->id]);

    $this->actingAs($this->user)
        ->withSession(['starter_recipes_requested_at' => now()->toISOString()])
        ->get(route('recipes.index'))
        ->assertInertia(
            fn (Assert $page) => $page->where('starterRecipes.generating', false)->where('starterRecipes.count', 0),
        )
        ->assertSessionMissing('starter_recipes_requested_at');
});

test('clears the starter recipe flag when the request has expired', function () {
    $this->actingAs($this->user)
        ->withSession(['starter_recipes_requested_at' => now()->subMinutes(6)->toISOString()])
        ->get(route('recipes.index'))
        ->assertInertia(fn (Assert $page) => $page->where('starterRecipes', null))
        ->assertSessionMissing('starter_recipes_requested_at');
});
