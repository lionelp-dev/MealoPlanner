<?php

namespace Tests\Integration\Actions\ShoppingList;

use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Actions\Recipes\RecipeStoreAction;
use App\Actions\ShoppingList\ShoppingListAggregateByIngredientAction;
use App\Data\Requests\PlannedMeal\Entities\PlannedMealRequestData;
use App\Data\Requests\PlannedMeal\PlannedMealStoreRequestData;
use App\Data\Requests\Recipe\RecipeStoreRequestData;
use App\Models\IngredientCategory;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpUserMultiplePlannedMealStoreRequestDataContext();
});

test('groups ingredients by checked status', function () {
    /** @var \Tests\TestCase $this */
    $workspace = $this->user->defaultWorkspace();
    $this->assertNotNull($workspace);
    $plannedMeals = app(PlannedMealStoreAction::class)->execute(
        $this->user,
        $workspace,
        $this->userMultiplePlannedMealStoreRequestData,
    );

    $shoppingList = $this->findShoppingListForWorkspaceAndDate($workspace, $plannedMeals[0]->planned_date);
    $shoppingList
        ->plannedMealIngredients()
        ->where('planned_meal_id', $plannedMeals[0]->id)
        ->update(['is_checked' => true]);

    $grouped = app(ShoppingListAggregateByIngredientAction::class)($shoppingList->refresh());

    $checkedIngredientsCount = $plannedMeals[0]->recipe()->firstOrFail()->ingredients()->count();
    $uncheckedIngredientsCount = $plannedMeals[1]->recipe()->firstOrFail()->ingredients()->count();

    expect($grouped['checked'])->toHaveCount($checkedIngredientsCount);
    expect($grouped['unchecked'])->toHaveCount($uncheckedIngredientsCount);

    foreach ([...$grouped['checked'], ...$grouped['unchecked']] as $ingredient) {
        expect($ingredient)->toHaveKeys([
            'shopping_list_id',
            'ingredient_id',
            'name',
            'category_id',
            'category_name',
            'category_slug',
            'total_quantity',
            'unit',
            'is_checked',
            'from_planned_meals',
            'from_recipes',
        ]);
    }

    foreach ($grouped['checked'] as $ingredient) {
        expect($ingredient['is_checked'])->toBeTrue();
        expect(data_get($ingredient, 'from_planned_meals.0.planned_meal_id'))->toBe($plannedMeals[0]->id);
    }

    foreach ($grouped['unchecked'] as $ingredient) {
        expect($ingredient['is_checked'])->toBeFalse();
        expect(data_get($ingredient, 'from_planned_meals.0.planned_meal_id'))->toBe($plannedMeals[1]->id);
    }
});

test('aggregates quantities by ingredient and unit', function () {
    /** @var \Tests\TestCase $this */
    $workspace = $this->user->defaultWorkspace();
    $this->assertNotNull($workspace);
    $categoryId = IngredientCategory::query()->where('slug', 'autres')->value('id');

    $firstRecipe = app(RecipeStoreAction::class)->execute(
        $this->user,
        RecipeStoreRequestData::from([
            ...$this->recipeStoreRequestData->except('name', 'serving_size', 'ingredients')->transform(),
            'name' => 'Aggregate first recipe',
            'serving_size' => 1,
            'ingredients' => [
                [
                    'name' => 'Shopping List Unit Tomatoes',
                    'quantity' => 2,
                    'unit' => 'pieces',
                    'category_id' => $categoryId,
                ],
                [
                    'name' => 'Shopping List Unit Onions',
                    'quantity' => 1,
                    'unit' => 'pieces',
                    'category_id' => $categoryId,
                ],
            ],
        ]),
    );
    $secondRecipe = app(RecipeStoreAction::class)->execute(
        $this->user,
        RecipeStoreRequestData::from([
            ...$this->recipeStoreRequestData->except('name', 'serving_size', 'ingredients')->transform(),
            'name' => 'Aggregate second recipe',
            'serving_size' => 1,
            'ingredients' => [
                [
                    'name' => 'Shopping List Unit Tomatoes',
                    'quantity' => 3,
                    'unit' => 'pieces',
                    'category_id' => $categoryId,
                ],
                ['name' => 'Shopping List Unit Onions', 'quantity' => 2, 'unit' => 'kg', 'category_id' => $categoryId],
            ],
        ]),
    );

    $plannedMeals = app(PlannedMealStoreAction::class)->execute(
        $this->user,
        $workspace,
        PlannedMealStoreRequestData::from([
            'planned_meals' => [
                PlannedMealRequestData::from([
                    ...$this->userPlannedMealRequestData->except('recipe_id')->transform(),
                    'recipe_id' => $firstRecipe->id,
                ])->toArray(),
                PlannedMealRequestData::from([
                    ...$this->userPlannedMealRequestData->except('recipe_id')->transform(),
                    'recipe_id' => $secondRecipe->id,
                ])->toArray(),
            ],
        ]),
    );

    $shoppingList = $this->findShoppingListForWorkspaceAndDate($workspace, $plannedMeals[0]->planned_date);
    $grouped = app(ShoppingListAggregateByIngredientAction::class)($shoppingList);

    expect($grouped['checked'])->toBeEmpty();
    expect($grouped['unchecked'])->toHaveCount(3);

    $tomatoesEntry = collect($grouped['unchecked'])->sole(
        fn ($item) => $item['name'] === 'Shopping List Unit Tomatoes' && $item['unit'] === 'pieces',
    );
    $onionsPiecesEntry = collect($grouped['unchecked'])->sole(
        fn ($item) => $item['name'] === 'Shopping List Unit Onions' && $item['unit'] === 'pieces',
    );
    $onionsKgEntry = collect($grouped['unchecked'])->sole(
        fn ($item) => $item['name'] === 'Shopping List Unit Onions' && $item['unit'] === 'kg',
    );

    expect($tomatoesEntry['total_quantity'])->toBe(5.0);
    expect($onionsPiecesEntry['total_quantity'])->toBe(1.0);
    expect($onionsKgEntry['total_quantity'])->toBe(2.0);

    $fromPlannedMeals = $tomatoesEntry['from_planned_meals'];
    $this->assertIsArray($fromPlannedMeals);
    $totalQuantity = array_sum(array_column($fromPlannedMeals, 'ingredient_quantity'));

    expect($totalQuantity)->toBe($tomatoesEntry['total_quantity']);
    expect($tomatoesEntry['unit'])->toBe('pieces');
    expect($tomatoesEntry['category_id'])->toBe($categoryId);
    expect($tomatoesEntry['category_name'])->toBe('Autres');
    expect($tomatoesEntry['category_slug'])->toBe('autres');
    expect($tomatoesEntry['from_planned_meals'])->toHaveCount(2);
    expect($tomatoesEntry['from_recipes'])->toHaveCount(2);
    expect(data_get($fromPlannedMeals, '0.ingredient_quantity'))->toBeFloat();
    expect(data_get($fromPlannedMeals, '1.ingredient_quantity'))->toBeFloat();
});
