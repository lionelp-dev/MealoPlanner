<?php

namespace Tests\Feature\Recipe;

use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Exceptions\Recipe\RecipeUpdateAuthorizationException;
use Inertia\Testing\AssertableInertia as Assert;

test('recipes screen can be rendered', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)->get(route('recipes.index'))->assertOk();
});

test('create recipe screen can be rendered', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)
        ->get(route('recipes.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('recipe/create')->has('ingredient_categories'));
});

test('recipe detail panel data can be rendered on recipes screen', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeContext();
    $ingredientsCount = $this->recipe->ingredients()->count();

    $this->actingAs($this->user)
        ->get(route('recipes.index', ['recipe' => $this->recipe->id]))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->component('recipe/index')
                ->where('selected_recipe.id', $this->recipe->id)
                ->has('selected_recipe.ingredients', $ingredientsCount)
                ->has('recipes.data.0.ingredients'),
        );
});

test('edit recipe screen can be rendered', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeContext();
    $this->actingAs($this->user)
        ->get(route('recipes.edit', $this->recipe))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('recipe/edit')->has('ingredient_categories'));
});

test('cannot select another user’s private recipe', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpOtherUserRecipeContext();

    $this->actingAs($this->user)
        ->get(route('recipes.index', ['recipe' => $this->otherUserRecipe->id]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('recipe/index')->where('selected_recipe', null));
});

test('cannot edit another user’s private recipe', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpOtherUserRecipeContext();

    $this->actingAs($this->user)
        ->get(route('recipes.edit', $this->otherUserRecipe))
        ->assertRedirect()
        ->assertSessionHas('error', RecipeUpdateAuthorizationException::message());
});

describe('recipes planned in a shared workspace', function () {
    beforeEach(function () {
        /** @var \Tests\TestCase $this */
        $this->setUpSharedWorkspaceContext();
        $this->setUpUserPlannedMealStoreRequestDataContext();
        $this->withSession(['current_workspace_id' => $this->sharedWorkspace->id]);
        app(PlannedMealStoreAction::class)->execute(
            $this->user,
            $this->sharedWorkspace,
            $this->userPlannedMealStoreRequestData,
        );
    });

    test('editor can view a planned recipe from another member', function () {
        /** @var \Tests\TestCase $this */
        $this->actingAs($this->editorUser)
            ->get(route('recipes.index', ['recipe' => $this->recipe->id]))
            ->assertOk()
            ->assertInertia(
                fn (Assert $page) => $page->component('recipe/index')->where('selected_recipe.id', $this->recipe->id),
            );
    });

    test('viewer can view a planned recipe from another member', function () {
        /** @var \Tests\TestCase $this */
        $this->actingAs($this->viewerUser)
            ->get(route('recipes.index', ['recipe' => $this->recipe->id]))
            ->assertOk()
            ->assertInertia(
                fn (Assert $page) => $page->component('recipe/index')->where('selected_recipe.id', $this->recipe->id),
            );
    });
});

test('guest must sign in to browse recipes', function () {
    /** @var \Tests\TestCase $this */
    $this->get(route('recipes.index'))->assertRedirect(route('login'));
});

test('guest must sign in to open the recipe creation page', function () {
    /** @var \Tests\TestCase $this */
    $this->get(route('recipes.create'))->assertRedirect(route('login'));
});

test('guest must sign in to open the recipe editor', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeContext();
    $this->get(route('recipes.edit', $this->recipe))->assertRedirect(route('login'));
});

test('guest must sign in to store a recipe', function () {
    /** @var \Tests\TestCase $this */
    $this->post(route('recipes.store'), $this->recipeStoreRequestData->transform())->assertRedirect(route('login'));
});

test('guest must sign in to update a recipe', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeUpdateRequestDataContext();
    $this->put(route('recipes.update', $this->recipe), $this->recipeUpdateRequestData->transform())->assertRedirect(
        route('login'),
    );
});

test('guest must sign in to delete a recipe', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeContext();
    $this->delete(route('recipes.destroy', $this->recipe))->assertRedirect(route('login'));
});
