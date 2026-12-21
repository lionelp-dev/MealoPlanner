<?php

namespace Tests\Integration\Actions\PlannedMeal;

use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Actions\PlannedMeal\PlannedMealWeekQueryAction;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->setUpUserPlannedMealStoreRequestDataContext();
});

describe('PlannedMealWeekQueryAction', function () {
    test('returns only meals belonging to the current workspace', function () {
        /** @var \Tests\TestCase $this */
        $plannedMealStoreAction = app(PlannedMealStoreAction::class);
        [$plannedMeal] = $plannedMealStoreAction->execute(
            $this->user,
            $this->sharedWorkspace,
            $this->userPlannedMealStoreRequestData,
        );
        $plannedMealStoreAction->execute(
            $this->user,
            $this->user->defaultWorkspace(),
            $this->userPlannedMealStoreRequestData,
        );

        $query = app(PlannedMealWeekQueryAction::class);
        $meals = $query($this->sharedWorkspace, $plannedMeal->planned_date->toDateString());

        expect($meals->modelKeys())->toBe([$plannedMeal->id]);
    });

    test('returns meals for a specific week range', function () {
        /** @var \Tests\TestCase $this */
        [$plannedMeal] = app(PlannedMealStoreAction::class)->execute(
            $this->user,
            $this->sharedWorkspace,
            $this->userPlannedMealStoreRequestData,
        );
        $plannedMealWeekQueryAction = app(PlannedMealWeekQueryAction::class);
        $currentWeek = $plannedMeal->planned_date->toDateString();
        $nextWeek = $plannedMeal->planned_date->copy()->addWeek()->toDateString();

        expect($plannedMealWeekQueryAction($this->sharedWorkspace, $currentWeek))->toHaveCount(1);
        expect($plannedMealWeekQueryAction($this->sharedWorkspace, $nextWeek))->toBeEmpty();
    });

    test('returns empty collection when no meals exist for the week', function () {
        /** @var \Tests\TestCase $this */
        expect(app(PlannedMealWeekQueryAction::class)($this->sharedWorkspace))->toBeEmpty();
    });
});
