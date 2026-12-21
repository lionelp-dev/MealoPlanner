<?php

namespace Tests\Integration\Actions\PlannedMeal;

use App\Actions\PlannedMeal\PlannedMealCopyAction;
use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Actions\PlannedMeal\PlannedMealUpdateAction;
use App\Data\Requests\PlannedMeal\PlannedMealCopyRequestData;
use App\Data\Requests\PlannedMeal\PlannedMealUpdateRequestData;
use App\Models\ShoppingListPlannedMealIngredient;
use Carbon\Carbon;
use Illuminate\Auth\Access\AuthorizationException;

use function Pest\Laravel\assertDatabaseHas;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->setUpUserPlannedMealStoreRequestDataContext();
    $this->setUpUserPlannedMealUpdateRequestDataContext();
    $this->setUpViewerPlannedMealUpdateRequestDataContext();
});

describe('PlannedMealUpdateAction', function () {
    test('successfully updates a planned meal', function () {
        /** @var \Tests\TestCase $this */
        $plannedMeals = app(PlannedMealStoreAction::class)->execute(
            $this->user,
            $this->user->defaultWorkspace(),
            $this->userPlannedMealStoreRequestData,
        );

        $updatedPlannedMeal = app(PlannedMealUpdateAction::class)->execute(
            $this->user,
            $plannedMeals[0]->workspace,
            $plannedMeals[0],
            $this->userPlannedMealUpdateRequestData,
        );

        expect($updatedPlannedMeal->id)->toBe($plannedMeals[0]->id);

        $plannedMealData = $this->userPlannedMealUpdateRequestData->transform();

        assertDatabaseHas('planned_meals', [
            'id' => $plannedMeals[0]->id,
            'workspace_id' => $this->user->defaultWorkspace()->id,
            'user_id' => $this->user->id,
            ...$plannedMealData,
            'planned_date' => Carbon::parse($plannedMealData['planned_date'])->toDateTimeString(),
        ]);
    });

    test('throws AuthorizationException when viewer attempts to update a meal', function () {
        /** @var \Tests\TestCase $this */
        $plannedMeals = app(PlannedMealStoreAction::class)->execute(
            $this->user,
            $this->sharedWorkspace,
            $this->userPlannedMealStoreRequestData,
        );

        expect(function () use ($plannedMeals) {
            /** @var \Tests\TestCase $this */
            app(PlannedMealUpdateAction::class)->execute(
                $this->viewerUser,
                $plannedMeals[0]->workspace,
                $plannedMeals[0],
                $this->viewerPlannedMealUpdateRequestData,
            );
        })->toThrow(AuthorizationException::class);
    });

    test('throws AuthorizationException when replacing the recipe', function () {
        /** @var \Tests\TestCase $this */
        $plannedMeals = app(PlannedMealStoreAction::class)->execute(
            $this->user,
            $this->user->defaultWorkspace(),
            $this->userPlannedMealStoreRequestData,
        );

        expect(function () use ($plannedMeals) {
            /** @var \Tests\TestCase $this */
            app(PlannedMealUpdateAction::class)->execute(
                $this->user,
                $plannedMeals[0]->workspace,
                $plannedMeals[0],
                PlannedMealUpdateRequestData::from([
                    'recipe_id' => 'non-existent-uuid',
                    'meal_time_id' => $this->mealTime->id,
                    'planned_date' => now()->addDays(2)->format('Y-m-d'),
                    'serving_size' => 2,
                ]),
            );
        })->toThrow(AuthorizationException::class);
    });

    test('refuses an indirect portion change when moving another member meal into a duplicate', function () {
        /** @var \Tests\TestCase $this */
        [$source] = app(PlannedMealStoreAction::class)->execute(
            $this->user,
            $this->sharedWorkspace,
            $this->userPlannedMealStoreRequestData,
        );
        $target = $source->replicate();
        $target->planned_date = $source->planned_date->copy()->addDay();
        $target->save();

        $plannedMealUpdateRequestData = PlannedMealUpdateRequestData::from([
            'planned_date' => $target->planned_date->toDateString(),
            'meal_time_id' => $source->meal_time_id,
        ]);

        expect(
            fn () => app(PlannedMealUpdateAction::class)->execute(
                $this->editorUser,
                $this->sharedWorkspace,
                $source,
                $plannedMealUpdateRequestData,
            ),
        )->toThrow(AuthorizationException::class);
        expect($source->fresh())->not->toBeNull();
        expect($target->refresh()->serving_size)->toBe($source->serving_size);
    });

    test('moves another member’s meal to the next week without changing portions', function () {
        /** @var \Tests\TestCase $this */
        $workspace = $this->sharedWorkspace;
        [$meal] = app(PlannedMealStoreAction::class)->execute(
            $this->user,
            $workspace,
            $this->userPlannedMealStoreRequestData,
        );
        $moveRequest = PlannedMealUpdateRequestData::from([
            'meal_time_id' => $meal->meal_time_id,
            'planned_date' => $meal->planned_date->copy()->addWeek()->toDateString(),
        ]);
        $items = ShoppingListPlannedMealIngredient::where('planned_meal_id', $meal->id);
        $originalShoppingListId = $items->firstOrFail()->shopping_list_id;

        $updated = app(PlannedMealUpdateAction::class)->execute($this->editorUser, $workspace, $meal, $moveRequest);

        expect($updated->serving_size)->toBe($meal->serving_size);
        expect($updated->planned_date->toDateString())->toBe($moveRequest->planned_date);
        expect($items->firstOrFail()->shopping_list_id)->not->toBe($originalShoppingListId);
        expect($items->where('shopping_list_id', $originalShoppingListId)->exists())->toBeFalse();
    });

    test('rejects moving a meal through a different workspace', function () {
        /** @var \Tests\TestCase $this */
        $workspace = $this->sharedWorkspace;
        [$meal] = app(PlannedMealStoreAction::class)->execute(
            $this->user,
            $workspace,
            $this->userPlannedMealStoreRequestData,
        );
        $moveRequest = PlannedMealUpdateRequestData::from([
            'meal_time_id' => $meal->meal_time_id,
            'planned_date' => $meal->planned_date->copy()->addWeek()->toDateString(),
        ]);
        $action = app(PlannedMealUpdateAction::class);

        expect(fn () => $action->execute($this->user, $this->user->defaultWorkspace(), $meal, $moveRequest))->toThrow(
            AuthorizationException::class,
        );
    });

    test('rejects a portion change when an editor moves another member’s meal', function () {
        /** @var \Tests\TestCase $this */
        $workspace = $this->sharedWorkspace;
        [$meal] = app(PlannedMealStoreAction::class)->execute(
            $this->user,
            $workspace,
            $this->userPlannedMealStoreRequestData,
        );
        $moveRequest = PlannedMealUpdateRequestData::from([
            'serving_size' => 8,
            'meal_time_id' => $meal->meal_time_id,
            'planned_date' => $meal->planned_date->copy()->addWeek()->toDateString(),
        ]);
        $action = app(PlannedMealUpdateAction::class);

        expect(fn () => $action->execute($this->editorUser, $workspace, $meal, $moveRequest))->toThrow(
            AuthorizationException::class,
        );
    });

    test('rejects changing portions on a copy of another member’s recipe', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpEditorPlannedMealStoreRequestDataContext();
        $workspace = $this->sharedWorkspace;
        [$editorMeal] = app(PlannedMealStoreAction::class)->execute(
            $this->editorUser,
            $workspace,
            $this->editorPlannedMealStoreRequestData,
        );
        $copyRequest = PlannedMealCopyRequestData::from([
            'planned_meals' => [$editorMeal->id],
            'planned_date' => $editorMeal->planned_date->copy()->addWeek()->toDateString(),
        ]);

        app(PlannedMealCopyAction::class)->execute($this->user, $workspace, $copyRequest);
        $copy = $workspace->plannedMeals()->whereDate('planned_date', $copyRequest->planned_date)->sole();
        $updateRequest = PlannedMealUpdateRequestData::from([
            'planned_date' => $copyRequest->planned_date,
            'meal_time_id' => $copy->meal_time_id,
            'serving_size' => 7,
        ]);
        $action = app(PlannedMealUpdateAction::class);

        expect(fn () => $action->execute($this->user, $workspace, $copy, $updateRequest))->toThrow(
            AuthorizationException::class,
        );
    });
});
