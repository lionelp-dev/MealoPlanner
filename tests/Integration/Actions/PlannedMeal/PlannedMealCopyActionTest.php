<?php

namespace Tests\Integration\Actions\PlannedMeal;

use App\Actions\PlannedMeal\PlannedMealCopyAction;
use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Data\Requests\PlannedMeal\PlannedMealCopyRequestData;
use App\Models\ShoppingListPlannedMealIngredient;
use Illuminate\Auth\Access\AuthorizationException;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->setUpUserPlannedMealStoreRequestDataContext();
    $this->setUpEditorPlannedMealStoreRequestDataContext();

    [$this->ownerMeal] = app(PlannedMealStoreAction::class)->execute(
        $this->user,
        $this->sharedWorkspace,
        $this->userPlannedMealStoreRequestData,
    );
});

describe('copying meals from the shared workspace', function () {
    beforeEach(function () {
        /** @var \Tests\TestCase $this */
        [$this->editorMeal] = app(PlannedMealStoreAction::class)->execute(
            $this->editorUser,
            $this->sharedWorkspace,
            $this->editorPlannedMealStoreRequestData,
        );

        $this->copyRequest = PlannedMealCopyRequestData::from([
            'planned_meals' => [$this->ownerMeal->id, $this->editorMeal->id],
            'planned_date' => $this->ownerMeal->planned_date->copy()->addWeek()->toDateString(),
        ]);
    });

    test('copies both recipes to the target day under the requesting user', function () {
        /** @var \Tests\TestCase $this */
        $workspace = $this->sharedWorkspace;

        app(PlannedMealCopyAction::class)->execute($this->user, $workspace, $this->copyRequest);

        $copies = $workspace->plannedMeals()->whereDate('planned_date', $this->copyRequest->planned_date)->get();

        expect($copies)->toHaveCount(2);
        expect($copies->pluck('recipe_id')->all())->toEqualCanonicalizing([
            $this->ownerMeal->recipe_id,
            $this->editorMeal->recipe_id,
        ]);
        expect($copies->pluck('user_id')->unique()->all())->toBe([$this->user->id]);
    });

    test('preserves portions and meal time for another member’s recipe', function () {
        /** @var \Tests\TestCase $this */
        $workspace = $this->sharedWorkspace;

        app(PlannedMealCopyAction::class)->execute($this->user, $workspace, $this->copyRequest);

        $copy = $workspace
            ->plannedMeals()
            ->whereDate('planned_date', $this->copyRequest->planned_date)
            ->where('recipe_id', $this->editorMeal->recipe_id)
            ->sole();

        expect($copy->serving_size)->toBe($this->editorMeal->serving_size);
        expect($copy->meal_time_id)->toBe($this->editorMeal->meal_time_id);
    });

    test('adds the copied meal ingredients to the shopping list', function () {
        /** @var \Tests\TestCase $this */
        $workspace = $this->sharedWorkspace;

        app(PlannedMealCopyAction::class)->execute($this->user, $workspace, $this->copyRequest);

        $copy = $workspace
            ->plannedMeals()
            ->whereDate('planned_date', $this->copyRequest->planned_date)
            ->where('recipe_id', $this->editorMeal->recipe_id)
            ->sole();

        expect(ShoppingListPlannedMealIngredient::where('planned_meal_id', $copy->id)->exists())->toBeTrue();
    });

    test('rolls back the entire batch when a duplicate would change another author’s portions', function () {
        /** @var \Tests\TestCase $this */
        $workspace = $this->sharedWorkspace;

        app(PlannedMealCopyAction::class)->execute($this->user, $workspace, $this->copyRequest);

        $action = app(PlannedMealCopyAction::class);

        expect(fn () => $action->execute($this->user, $workspace, $this->copyRequest))->toThrow(
            AuthorizationException::class,
        );

        $copies = $workspace->plannedMeals()->whereDate('planned_date', $this->copyRequest->planned_date)->get();
        expect($copies)->toHaveCount(2);
        expect($copies->sole('recipe_id', $this->ownerMeal->recipe_id)->serving_size)->toBe(
            $this->ownerMeal->serving_size,
        );
        expect($copies->sole('recipe_id', $this->editorMeal->recipe_id)->serving_size)->toBe(
            $this->editorMeal->serving_size,
        );
    });

    test('copies nothing when a viewer attempts to copy meals', function () {
        /** @var \Tests\TestCase $this */
        $action = app(PlannedMealCopyAction::class);

        expect(fn () => $action->execute($this->viewerUser, $this->sharedWorkspace, $this->copyRequest))->toThrow(
            AuthorizationException::class,
        );

        expect(
            $this->sharedWorkspace
                ->plannedMeals()
                ->whereDate('planned_date', $this->copyRequest->planned_date)
                ->exists(),
        )->toBeFalse();
    });

    test('copies nothing when one meal was deleted', function () {
        /** @var \Tests\TestCase $this */
        $this->editorMeal->delete();
        $action = app(PlannedMealCopyAction::class);

        expect(fn () => $action->execute($this->user, $this->sharedWorkspace, $this->copyRequest))->toThrow(
            AuthorizationException::class,
        );

        expect(
            $this->sharedWorkspace
                ->plannedMeals()
                ->whereDate('planned_date', $this->copyRequest->planned_date)
                ->exists(),
        )->toBeFalse();
    });

    test('copies nothing when a recipe author left the workspace', function () {
        /** @var \Tests\TestCase $this */
        $this->sharedWorkspace->users()->detach($this->editorUser);
        $action = app(PlannedMealCopyAction::class);

        expect(fn () => $action->execute($this->user, $this->sharedWorkspace, $this->copyRequest))->toThrow(
            AuthorizationException::class,
        );

        expect(
            $this->sharedWorkspace
                ->plannedMeals()
                ->whereDate('planned_date', $this->copyRequest->planned_date)
                ->exists(),
        )->toBeFalse();
    });
});

test('copies nothing when one meal belongs to another workspace', function () {
    /** @var \Tests\TestCase $this */
    $personalWorkspace = $this->editorUser->defaultWorkspace();
    $this->assertNotNull($personalWorkspace);

    [$personalMeal] = app(PlannedMealStoreAction::class)->execute(
        $this->editorUser,
        $personalWorkspace,
        $this->editorPlannedMealStoreRequestData,
    );
    $copyRequest = PlannedMealCopyRequestData::from([
        'planned_meals' => [$this->ownerMeal->id, $personalMeal->id],
        'planned_date' => $this->ownerMeal->planned_date->copy()->addWeek()->toDateString(),
    ]);
    $action = app(PlannedMealCopyAction::class);

    expect(fn () => $action->execute($this->user, $this->sharedWorkspace, $copyRequest))->toThrow(
        AuthorizationException::class,
    );

    expect(
        $this->sharedWorkspace->plannedMeals()->whereDate('planned_date', $copyRequest->planned_date)->exists(),
    )->toBeFalse();
});
