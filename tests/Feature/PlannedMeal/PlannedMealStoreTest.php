<?php

namespace Tests\Feature\PlannedMeal;

use App\Exceptions\PlannedMeal\PlannedMealStoreAuthorizationException;
use App\Messages\PlannedMeal\PlannedMealStoredMessage;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->setUpUserPlannedMealStoreRequestDataContext();
    $this->setUpUserMultiplePlannedMealStoreRequestDataContext();
    $this->setUpUserInvalidPlannedMealStoreRequestDataContext();
    $this->setUpViewerPlannedMealStoreRequestDataContext();
});

describe('PlannedMealStore', function () {
    describe('validation errors', function () {
        test('when recipe not valid', function () {
            /** @var \Tests\TestCase $this */
            $response = $this->actingAs($this->user)
                ->post(route('meal-planning.store'), $this->userInvalidPlannedMealStoreRequestData->transform())
                ->assertSessionHasErrors();
        });
    });

    describe('authorization errors', function () {
        test('when viewer attempts to plan a meal in a sharedWorkspace', function () {
            /** @var \Tests\TestCase $this */
            $response = $this->actingAs($this->viewerUser)
                ->withSession(['current_workspace_id' => $this->sharedWorkspace->id])
                ->post(route('meal-planning.store'), $this->viewerPlannedMealStoreRequestData->transform())
                ->assertSessionHas('error', PlannedMealStoreAuthorizationException::message());
        });
    });

    describe('success messages', function () {
        test('when single meal is valid', function () {
            /** @var \Tests\TestCase $this */
            $this->actingAs($this->user)
                ->post(route('meal-planning.store'), $this->userPlannedMealStoreRequestData->transform())
                ->assertSessionHas('success', PlannedMealStoredMessage::message());
        });

        test('synchronizes the shopping list when a meal is planned', function () {
            /** @var \Tests\TestCase $this */
            $this->actingAs($this->user)
                ->post(route('meal-planning.store'), $this->userPlannedMealStoreRequestData->transform())
                ->assertSessionHas('success', PlannedMealStoredMessage::message());

            $shoppingList = $this->findShoppingListForWorkspaceAndDate(
                $this->user->defaultWorkspace(),
                $this->userPlannedMealRequestData->planned_date,
            );

            expect($shoppingList->plannedMealIngredients)->toHaveCount($this->recipe->ingredients()->count());
        });

        test('when multiple meals are valid', function () {
            /** @var \Tests\TestCase $this */
            $this->actingAs($this->user)
                ->post(route('meal-planning.store'), $this->userMultiplePlannedMealStoreRequestData->transform())
                ->assertSessionHas('success', PlannedMealStoredMessage::message());
        });

        test('when meal is duplicate', function () {
            /** @var \Tests\TestCase $this */
            $this->actingAs($this->user)->post(
                route('meal-planning.store'),
                $this->userPlannedMealStoreRequestData->transform(),
            );

            $this->actingAs($this->user)
                ->post(route('meal-planning.store'), $this->userPlannedMealStoreRequestData->transform())
                ->assertSessionHas('success', PlannedMealStoredMessage::message());
        });
    });
});
