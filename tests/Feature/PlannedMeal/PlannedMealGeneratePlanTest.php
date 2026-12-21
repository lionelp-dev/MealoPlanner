<?php

namespace Tests\Feature\PlannedMeal;

use App\Exceptions\Workspace\WorkspacePlanningEditAuthorizationException;
use App\Messages\PlannedMeal\MealPlanGeneratedMessage;
use App\Models\PlannedMeal;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeContext();
});

test('uses the requested meal time and serves the whole date range', function () {
    $mealTime = $this->recipe->mealTimes()->firstOrFail();

    $this->actingAs($this->user)
        ->post(route('meal-planning.generate'), [
            'startDate' => '2026-09-01',
            'endDate' => '2026-09-03',
            'serving_size' => 3,
            'meal_times' => [
                ['name' => $mealTime->slug, 'distribution' => [1, 2]],
                ['name' => 'unknown-meal-time', 'distribution' => [1]],
            ],
        ])
        ->assertSessionHas('success', MealPlanGeneratedMessage::forCreatedCount(3));

    $meals = $this->user->plannedMeals()->orderBy('planned_date')->get();
    expect($meals->map(fn (PlannedMeal $meal) => $meal->planned_date->toDateString())->all())->toBe([
        '2026-09-01',
        '2026-09-02',
        '2026-09-03',
    ]);
    expect($meals->pluck('meal_time_id')->unique()->values()->all())->toBe([$mealTime->id]);
    expect($meals->pluck('serving_size')->unique()->values()->all())->toBe([3]);
});

test('generating with an empty catalogue creates no meals', function () {
    $this->setUpOtherUserContext();

    $this->actingAs($this->otherUser)
        ->post(route('meal-planning.generate'), [
            'startDate' => '2026-09-01',
            'endDate' => '2026-09-03',
            'serving_size' => 2,
        ])
        ->assertSessionHas('success', MealPlanGeneratedMessage::forCreatedCount(0));

    expect($this->otherUser->plannedMeals()->exists())->toBeFalse();
});

describe('PlannedMealGeneratePlan', function () {
    describe('success messages', function () {
        test('when date range is valid', function () {
            /** @var \Tests\TestCase $this */
            $this->actingAs($this->user)
                ->post(route('meal-planning.generate'), [
                    'startDate' => '2026-09-01',
                    'endDate' => '2026-09-03',
                    'serving_size' => 2,
                ])
                ->assertSessionHas('success', MealPlanGeneratedMessage::forCreatedCount(PlannedMeal::query()->count()));
        });
    });

    describe('error messages', function () {
        test('when date range is invalid', function () {
            /** @var \Tests\TestCase $this */
            $this->actingAs($this->user)
                ->post(route('meal-planning.generate'), [
                    'startDate' => '2026-09-03',
                    'endDate' => '2026-09-01',
                    'serving_size' => 1,
                ])
                ->assertSessionHasErrors('endDate');
        });
    });

    describe('forbidden messages', function () {
        test('when a viewer attempts to generate a plan', function () {
            /** @var \Tests\TestCase $this */
            $this->setUpSharedWorkspaceContext();
            $this->actingAs($this->viewerUser)
                ->withSession(['current_workspace_id' => $this->sharedWorkspace->id])
                ->post(route('meal-planning.generate'), [
                    'startDate' => '2026-09-01',
                    'endDate' => '2026-09-03',
                    'serving_size' => 2,
                ])
                ->assertSessionHas('error', WorkspacePlanningEditAuthorizationException::message());
        });
    });
});
