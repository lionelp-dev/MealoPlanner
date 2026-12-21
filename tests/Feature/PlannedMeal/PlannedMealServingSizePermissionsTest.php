<?php

namespace Tests\Feature\PlannedMeal;

use App\Actions\PlannedMeal\PlannedMealCopyAction;
use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Data\Requests\PlannedMeal\PlannedMealCopyRequestData;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->withSession(['current_workspace_id' => $this->sharedWorkspace->id]);
});

test('owner can change portions on their own meal', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpUserPlannedMealStoreRequestDataContext();
    [$meal] = app(PlannedMealStoreAction::class)->execute(
        $this->user,
        $this->sharedWorkspace,
        $this->userPlannedMealStoreRequestData,
    );

    $this->actingAs($this->user)
        ->get(route('meal-planning.index', ['week' => $meal->planned_date->toDateString()]))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->has('plannedMeals', 1)
                ->where('plannedMeals.0.id', $meal->id)
                ->where('plannedMeals.0.can.update_serving_size', true),
        );
});

test('owner cannot change portions on an editor’s meal', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpEditorPlannedMealStoreRequestDataContext();
    [$meal] = app(PlannedMealStoreAction::class)->execute(
        $this->editorUser,
        $this->sharedWorkspace,
        $this->editorPlannedMealStoreRequestData,
    );

    $this->actingAs($this->user)
        ->get(route('meal-planning.index', ['week' => $meal->planned_date->toDateString()]))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->has('plannedMeals', 1)
                ->where('plannedMeals.0.id', $meal->id)
                ->where('plannedMeals.0.can.update_serving_size', false),
        );
});

test('editor can change portions on their own meal', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpEditorPlannedMealStoreRequestDataContext();
    [$meal] = app(PlannedMealStoreAction::class)->execute(
        $this->editorUser,
        $this->sharedWorkspace,
        $this->editorPlannedMealStoreRequestData,
    );

    $this->actingAs($this->editorUser)
        ->get(route('meal-planning.index', ['week' => $meal->planned_date->toDateString()]))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->has('plannedMeals', 1)
                ->where('plannedMeals.0.id', $meal->id)
                ->where('plannedMeals.0.can.update_serving_size', true),
        );
});

test('editor cannot change portions on the owner’s meal', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpUserPlannedMealStoreRequestDataContext();
    [$meal] = app(PlannedMealStoreAction::class)->execute(
        $this->user,
        $this->sharedWorkspace,
        $this->userPlannedMealStoreRequestData,
    );

    $this->actingAs($this->editorUser)
        ->get(route('meal-planning.index', ['week' => $meal->planned_date->toDateString()]))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->has('plannedMeals', 1)
                ->where('plannedMeals.0.id', $meal->id)
                ->where('plannedMeals.0.can.update_serving_size', false),
        );
});

test('editor cannot change portions on a copy of the owner’s recipe', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpUserPlannedMealStoreRequestDataContext();
    [$meal] = app(PlannedMealStoreAction::class)->execute(
        $this->user,
        $this->sharedWorkspace,
        $this->userPlannedMealStoreRequestData,
    );

    $copyRequest = PlannedMealCopyRequestData::from([
        'planned_meals' => [$meal->id],
        'planned_date' => $meal->planned_date->copy()->addWeek()->toDateString(),
    ]);
    app(PlannedMealCopyAction::class)->execute($this->editorUser, $this->sharedWorkspace, $copyRequest);
    $copy = $this->sharedWorkspace->plannedMeals()->where('user_id', $this->editorUser->id)->sole();

    $this->actingAs($this->editorUser)
        ->get(route('meal-planning.index', ['week' => $copy->planned_date->toDateString()]))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->has('plannedMeals', 1)
                ->where('plannedMeals.0.id', $copy->id)
                ->where('plannedMeals.0.can.update_serving_size', false),
        );
});

test('viewer cannot change portions on a meal they created as an editor', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpEditorPlannedMealStoreRequestDataContext();
    [$meal] = app(PlannedMealStoreAction::class)->execute(
        $this->editorUser,
        $this->sharedWorkspace,
        $this->editorPlannedMealStoreRequestData,
    );
    $this->sharedWorkspace->giveViewerPermissions($this->editorUser);

    $this->actingAs($this->editorUser)
        ->get(route('meal-planning.index', ['week' => $meal->planned_date->toDateString()]))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->has('plannedMeals', 1)
                ->where('plannedMeals.0.id', $meal->id)
                ->where('plannedMeals.0.can.update_serving_size', false),
        );
});
