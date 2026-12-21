<?php

namespace Tests\Integration\Actions\ShoppingList;

use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Actions\ShoppingList\ShoppingListGroupByRecipeAction;
use App\Data\Requests\PlannedMeal\PlannedMealStoreRequestData;
use App\Models\Ingredient;
use App\Models\Recipe;

test('groups ingredients by recipe and checked status', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpUserMultiplePlannedMealStoreRequestDataContext();
    $plannedMeals = app(PlannedMealStoreAction::class)->execute(
        $this->user,
        $this->user->defaultWorkspace(),
        $this->userMultiplePlannedMealStoreRequestData,
    );

    $shoppingList = $this->findShoppingListForWorkspaceAndDate(
        $this->user->defaultWorkspace(),
        $plannedMeals[0]->planned_date,
    );
    $checkedIngredient = $shoppingList
        ->plannedMealIngredients()
        ->where('planned_meal_id', $plannedMeals[0]->id)
        ->firstOrFail();
    $checkedIngredient->update(['is_checked' => true]);

    $grouped = app(ShoppingListGroupByRecipeAction::class)($shoppingList->fresh());

    expect($grouped)->toHaveCount(2);

    $checkedRecipe = collect($grouped)->first(fn ($recipe) => $recipe['recipe_id'] === $plannedMeals[0]->recipe_id);
    $uncheckedRecipe = collect($grouped)->first(fn ($recipe) => $recipe['recipe_id'] === $plannedMeals[1]->recipe_id);

    expect($checkedRecipe['recipe_name'])->toBe($plannedMeals[0]->recipe->name);
    expect($checkedRecipe['ingredients']['checked'])->toHaveCount(1);
    expect($checkedRecipe['ingredients']['checked'][0])->toHaveKeys([
        'shopping_list_id',
        'ingredient_id',
        'name',
        'total_quantity',
        'unit',
        'is_checked',
        'from_planned_meals',
    ]);
    expect($checkedRecipe['ingredients']['checked'][0]['is_checked'])->toBeTrue();

    expect($uncheckedRecipe['recipe_name'])->toBe($plannedMeals[1]->recipe->name);
    expect($uncheckedRecipe['ingredients']['unchecked'])->not->toBeEmpty();
});

test('combines quantities from the same recipe while preserving checked and unchecked portions', function () {
    $workspace = $this->user->defaultWorkspace();
    $recipe = Recipe::factory()->create(['user_id' => $this->user->id, 'serving_size' => 2]);
    $ingredient = Ingredient::factory()->create(['user_id' => $this->user->id]);
    $recipe->ingredients()->attach($ingredient, ['quantity' => 100, 'unit' => 'g']);
    $monday = now()->startOfWeek();
    $meal = ['recipe_id' => $recipe->id, 'meal_time_id' => $this->mealTime->id];

    [$first, $second] = app(PlannedMealStoreAction::class)->execute(
        $this->user,
        $workspace,
        PlannedMealStoreRequestData::from([
            'planned_meals' => [
                [...$meal, 'planned_date' => $monday->toDateString(), 'serving_size' => 2],
                [...$meal, 'planned_date' => $monday->copy()->addDay()->toDateString(), 'serving_size' => 4],
            ],
        ]),
    );

    $shoppingList = $this->findShoppingListForWorkspaceAndDate($workspace, $monday);
    $group = app(ShoppingListGroupByRecipeAction::class);
    $ingredients = collect($group($shoppingList))->sole()['ingredients'];
    $combined = collect($ingredients['unchecked'])->sole();

    expect($combined['ingredient_id'])->toBe($ingredient->id);
    expect($combined['total_quantity'])->toBe(300.0);
    expect(array_column($combined['from_planned_meals'], 'planned_meal_id'))->toEqualCanonicalizing([
        $first->id,
        $second->id,
    ]);

    $shoppingList
        ->plannedMealIngredients()
        ->where('planned_meal_id', $first->id)
        ->update(['is_checked' => true]);
    $ingredients = collect($group($shoppingList))->sole()['ingredients'];

    expect(collect($ingredients['checked'])->sole()['total_quantity'])->toBe(100.0);
    expect(collect($ingredients['unchecked'])->sole()['total_quantity'])->toBe(200.0);
});
