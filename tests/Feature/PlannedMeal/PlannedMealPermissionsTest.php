<?php

namespace Tests\Feature\PlannedMeal;

use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->withSession(['current_workspace_id' => $this->sharedWorkspace->id]);
});

test('owner can manage planned meals', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)
        ->get(route('meal-planning.index'))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->where('can.create_planned_meal', true)
                ->where('can.copy_planned_meal', true)
                ->where('can.update_planned_meal', true)
                ->where('can.delete_planned_meal', true)
                ->where('can.generate_meal_plan', true),
        );
});

test('editor can manage planned meals', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->editorUser)
        ->get(route('meal-planning.index'))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->where('can.create_planned_meal', true)
                ->where('can.copy_planned_meal', true)
                ->where('can.update_planned_meal', true)
                ->where('can.delete_planned_meal', true)
                ->where('can.generate_meal_plan', true),
        );
});

test('viewer cannot manage planned meals', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->viewerUser)
        ->get(route('meal-planning.index'))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->where('can.create_planned_meal', false)
                ->where('can.copy_planned_meal', false)
                ->where('can.update_planned_meal', false)
                ->where('can.delete_planned_meal', false)
                ->where('can.generate_meal_plan', false),
        );
});

test('editor loses planning permissions on partial reload after becoming a viewer', function () {
    /** @var \Tests\TestCase $this */
    $response = $this->actingAs($this->editorUser)->get(route('meal-planning.index'));
    $page = Assert::fromTestResponse($response);
    $page->where('can.create_planned_meal', true);

    $this->sharedWorkspace->giveViewerPermissions($this->editorUser);

    $page->reloadOnly(
        ['plannedMeals', 'plannedMealImages', 'active_workspace_id', 'can'],
        fn (Assert $reloaded) => $reloaded->where('can.create_planned_meal', false)->missing('workspace_data'),
    );
});
