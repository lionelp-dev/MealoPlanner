<?php

use App\Actions\Recipes\RecipeSyncIngredientsAction;
use App\Data\Requests\Recipe\Entities\IngredientRequestData;
use App\Models\Ingredient;
use App\Models\IngredientCategory;

use function Pest\Laravel\assertDatabaseHas;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeContext();
});

describe('RecipeIngredientsSyncAction', function () {
    test('replaces recipe ingredients with the requested quantities and units', function () {
        /** @var \Tests\TestCase $this */
        $category = IngredientCategory::query()->where('slug', 'autres')->firstOrFail();
        $ingredients = [
            new IngredientRequestData('Red lentils', 150, 'g', $category->id),
            new IngredientRequestData('Vegetable stock', 500, 'ml', $category->id),
        ];
        expect($this->recipe->ingredients()->pluck('name')->all())->not->toContain('Red lentils');

        app(RecipeSyncIngredientsAction::class)($this->recipe, $ingredients);

        expect($this->recipe->ingredients()->count())->toBe(2);
        foreach ($ingredients as $expected) {
            $ingredient = $this->recipe->ingredients()->where('name', $expected->name)->sole();
            expect($ingredient->category_id)->toBe($expected->category_id);
            assertDatabaseHas('recipe_ingredient', [
                'recipe_id' => $this->recipe->id,
                'ingredient_id' => $ingredient->id,
                'quantity' => $expected->quantity,
                'unit' => $expected->unit,
            ]);
        }
    });

    test('can reclassify an existing ingredient while keeping name identity', function () {
        /** @var \Tests\TestCase $this */
        $firstCategory = IngredientCategory::query()->where('slug', 'autres')->firstOrFail();
        $secondCategory = IngredientCategory::query()->where('slug', 'fruits')->firstOrFail();

        $ingredient = Ingredient::factory()->create([
            'user_id' => $this->user->id,
            'name' => 'Tomate',
            'category_id' => $firstCategory->id,
        ]);

        app(RecipeSyncIngredientsAction::class)($this->recipe, [
            IngredientRequestData::from([
                'name' => $ingredient->name,
                'quantity' => 2,
                'unit' => 'piece',
                'category_id' => $secondCategory->id,
            ]),
        ]);

        expect($ingredient->refresh()->category_id)->toBe($secondCategory->id);
        expect(Ingredient::query()->where('user_id', $this->user->id)->where('name', 'Tomate')->count())->toBe(1);
    });
});
