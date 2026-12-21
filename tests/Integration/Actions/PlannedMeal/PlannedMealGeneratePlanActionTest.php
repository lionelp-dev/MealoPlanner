<?php

namespace Tests\Integration\Actions\PlannedMeal;

use App\Actions\PlannedMeal\PlannedMealGeneratePlanAction;
use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Data\Requests\PlannedMeal\PlannedMealGeneratePlanRequestData;
use App\Models\PlannedMeal;
use Illuminate\Auth\Access\AuthorizationException;
use InvalidArgumentException;

describe('PlannedMealGeneratePlanAction', function () {
    test('selects the combination with the fewest global ingredients', function () {
        /** @var \Tests\TestCase $this */
        $plannedMealGeneratePlanAction = app(PlannedMealGeneratePlanAction::class);
        $selectPlans = new \ReflectionMethod(
            $plannedMealGeneratePlanAction,
            'selectMealPlansWithFewestGlobalIngredients',
        );
        $selectPlans->setAccessible(true);

        $recipe = fn (string $id, array $ingredientIds): array => [
            'id' => $id,
            'name' => $id,
            'mealTimeIds' => [],
            'ingredients' => array_map(fn (int $ingredientId): array => ['id' => $ingredientId], $ingredientIds),
        ];

        $selectedPlans = $selectPlans->invoke($plannedMealGeneratePlanAction, [
            1 => [[$recipe('breakfast-local', [1, 2])], [$recipe('breakfast-global', [3, 4, 5])]],
            2 => [[$recipe('lunch-global', [3, 4, 5])], [$recipe('lunch-local', [6, 7])]],
        ]);

        expect($selectedPlans[1][0]['id'])
            ->toBe('breakfast-global')
            ->and($selectedPlans[2][0]['id'])
            ->toBe('lunch-global');
    });

    test('successfully generates a meal plan', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpRecipeContext();

        $createdCount = app(PlannedMealGeneratePlanAction::class)->execute(
            $this->user,
            $this->user->defaultWorkspace(),
            new PlannedMealGeneratePlanRequestData(startDate: '2026-09-01', endDate: '2026-09-03', serving_size: 2),
        );

        expect($createdCount)->toBeGreaterThan(0);

        $dates = PlannedMeal::query()
            ->where('user_id', $this->user->id)
            ->where('workspace_id', $this->user->defaultWorkspace()->id)
            ->pluck('planned_date')
            ->map(fn ($date) => $date->toDateString())
            ->unique()
            ->sort()
            ->values()
            ->all();

        expect($dates)->toBe(['2026-09-01', '2026-09-02', '2026-09-03']);
    });

    test('generates the full range when it is longer than the default distribution', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpRecipeContext();

        app(PlannedMealGeneratePlanAction::class)->execute(
            $this->user,
            $this->user->defaultWorkspace(),
            new PlannedMealGeneratePlanRequestData(startDate: '2026-09-01', endDate: '2026-09-10', serving_size: 1),
        );

        expect(
            PlannedMeal::query()
                ->where('workspace_id', $this->user->defaultWorkspace()->id)
                ->distinct('planned_date')
                ->count('planned_date'),
        )->toBe(10);
    });

    test('replaces only meals inside the requested range', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpRecipeContext();

        PlannedMeal::query()->create([
            'workspace_id' => $this->user->defaultWorkspace()->id,
            'user_id' => $this->user->id,
            'recipe_id' => $this->recipe->id,
            'meal_time_id' => $this->mealTime->id,
            'planned_date' => '2026-08-31',
            'serving_size' => 1,
        ]);

        app(PlannedMealGeneratePlanAction::class)->execute(
            $this->user,
            $this->user->defaultWorkspace(),
            new PlannedMealGeneratePlanRequestData(startDate: '2026-09-01', endDate: '2026-09-03', serving_size: 1),
        );

        expect(
            PlannedMeal::query()
                ->where('workspace_id', $this->user->defaultWorkspace()->id)
                ->whereDate('planned_date', '2026-08-31')
                ->exists(),
        )->toBeTrue();
    });

    test('throws AuthorizationException when viewer attempts to generate a plan', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpSharedWorkspaceContext();
        $requestData = PlannedMealGeneratePlanRequestData::from([
            'startDate' => '2026-09-01',
            'endDate' => '2026-09-03',
            'serving_size' => 2,
        ]);
        $action = app(PlannedMealGeneratePlanAction::class);

        expect(fn () => $action->execute($this->viewerUser, $this->sharedWorkspace, $requestData))->toThrow(
            AuthorizationException::class,
        );
    });

    test('throws InvalidArgumentException when generating plan with invalid date range', function () {
        /** @var \Tests\TestCase $this */
        expect(
            fn () => app(PlannedMealGeneratePlanAction::class)->execute(
                $this->user,
                $this->user->defaultWorkspace(),
                new PlannedMealGeneratePlanRequestData(startDate: '2026-09-03', endDate: '2026-09-01', serving_size: 1),
            ),
        )->toThrow(InvalidArgumentException::class);
    });

    test('replaces only editor meals across weeks and dispatches each deletion', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpSharedWorkspaceContext();
        $this->setUpEditorPlannedMealStoreRequestDataContext();
        $this->setUpUserPlannedMealStoreRequestDataContext();
        $store = app(PlannedMealStoreAction::class);
        [$ownerMeal] = $store->execute($this->user, $this->sharedWorkspace, $this->userPlannedMealStoreRequestData);
        [$firstWeekMeal] = $store->execute(
            $this->editorUser,
            $this->sharedWorkspace,
            $this->editorPlannedMealStoreRequestData,
        );
        $nextWeekMeal = $firstWeekMeal->replicate();
        $nextWeekMeal->planned_date = $firstWeekMeal->planned_date->copy()->addWeek();
        $nextWeekMeal->save();
        $deletedMealIds = [];
        PlannedMeal::deleted(function (PlannedMeal $plannedMeal) use (&$deletedMealIds): void {
            $deletedMealIds[] = $plannedMeal->id;
        });

        $requestData = PlannedMealGeneratePlanRequestData::from([
            'startDate' => $firstWeekMeal->planned_date->toDateString(),
            'endDate' => $nextWeekMeal->planned_date->toDateString(),
            'serving_size' => 2,
        ]);

        app(PlannedMealGeneratePlanAction::class)->execute($this->editorUser, $this->sharedWorkspace, $requestData);

        $editorRecipeIds = $this->sharedWorkspace
            ->plannedMeals()
            ->where('user_id', $this->editorUser->id)
            ->distinct()
            ->pluck('recipe_id')
            ->all();

        expect($deletedMealIds)->toBe([$firstWeekMeal->id, $nextWeekMeal->id]);
        expect($ownerMeal->fresh())->not->toBeNull();
        expect($editorRecipeIds)->toBe([$this->editorRecipe->id]);
    });
});
