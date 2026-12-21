<?php

namespace Tests\Feature\PlannedMeal;

use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Data\Requests\PlannedMeal\PlannedMealCopyRequestData;

test('editor can copy the owner’s meal to another day', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->setUpUserPlannedMealStoreRequestDataContext();
    [$plannedMeal] = app(PlannedMealStoreAction::class)->execute(
        $this->user,
        $this->sharedWorkspace,
        $this->userPlannedMealStoreRequestData,
    );
    $plannedMealCopyRequestData = PlannedMealCopyRequestData::from([
        'planned_meals' => [$plannedMeal->id],
        'planned_date' => $plannedMeal->planned_date->copy()->addDay()->toDateString(),
    ]);
    $this->actingAs($this->editorUser)
        ->withSession(['current_workspace_id' => $this->sharedWorkspace->id])
        ->post(route('meal-planning.copy'), $plannedMealCopyRequestData->transform())
        ->assertRedirect()
        ->assertSessionHas('success');

    $copy = $this->sharedWorkspace->plannedMeals()->where('user_id', $this->editorUser->id)->sole();
    expect($copy->recipe_id)->toBe($plannedMeal->recipe_id);
    expect($copy->planned_date->toDateString())->toBe($plannedMealCopyRequestData->planned_date);
});
