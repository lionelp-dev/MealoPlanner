<?php

use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Data\Requests\PlannedMeal\PlannedMealDestroyRequestData;
use App\Messages\PlannedMeal\PlannedMealsUnplannedMessage;
use App\Messages\PlannedMeal\PlannedMealUnplannedMessage;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpUserPlannedMealStoreRequestDataContext();
});

test('removes multiple planned meals and confirms the bulk deletion', function () {
    $this->setUpUserMultiplePlannedMealStoreRequestDataContext();
    $meals = app(PlannedMealStoreAction::class)->execute(
        $this->user,
        $this->user->defaultWorkspace(),
        $this->userMultiplePlannedMealStoreRequestData,
    );
    $ids = array_column($meals, 'id');

    $this->actingAs($this->user)
        ->delete(route('meal-planning.destroy'), ['planned_meals' => $ids])
        ->assertSessionHas('success', PlannedMealsUnplannedMessage::message());

    expect($this->user->plannedMeals()->whereKey($ids)->exists())->toBeFalse();
});

describe('PlannedMealDestroyTest', function () {
    describe('success messages', function () {
        test('when a planned meal successfully removed', function () {
            /** @var \Tests\TestCase $this */
            $plannedMeals = app(PlannedMealStoreAction::class)->execute(
                $this->user,
                $this->user->defaultWorkspace(),
                $this->userPlannedMealStoreRequestData,
            );

            $response = $this->actingAs($this->user)
                ->delete(
                    route('meal-planning.destroy'),
                    PlannedMealDestroyRequestData::from([
                        'planned_meals' => collect($plannedMeals)->pluck('id')->flatten()->all(),
                    ])->transform(),
                )
                ->assertSessionHas('success', PlannedMealUnplannedMessage::message());
        });
    });
});
