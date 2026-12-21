<?php

namespace Tests\Integration\Actions\Workspace;

use App\Actions\PlannedMeal\PlannedMealCopyAction;
use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Actions\Workspace\WorkspaceMemberDeleteAction;
use App\Actions\Workspace\WorkspaceStoreAction;
use App\Data\Requests\PlannedMeal\PlannedMealCopyRequestData;
use App\Data\Requests\Workspace\WorkspaceMemberDeleteRequestData;
use App\Exceptions\Workspace\WorkspaceMemberNotFoundException;
use App\Exceptions\Workspace\WorkspaceOwnerRemoveAuthorizationException;
use App\Models\PlannedMeal;
use App\Models\ShoppingListPlannedMealIngredient;
use RuntimeException;

use function Pest\Laravel\assertDatabaseHas;
use function Pest\Laravel\assertDatabaseMissing;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpPersonalWorkspaceContext();
    $this->setUpSharedWorkspaceContext();
    $this->setUpInviteeUserContext();
    $this->setUpSharedWorkspaceInvitationContext();
});

describe('WorkspaceMemberDeleteAction', function () {
    test('cannot remove workspace owner', function () {
        /** @var \Tests\TestCase $this */
        expect(function () {
            app(WorkspaceMemberDeleteAction::class)->execute(
                $this->user,
                $this->personalWorkspace,
                WorkspaceMemberDeleteRequestData::from([
                    'user_id' => $this->user->id,
                ]),
            );
        })->toThrow(WorkspaceOwnerRemoveAuthorizationException::class);
    });

    test('cannot delete a user who does not exist in this workspace', function () {
        /** @var \Tests\TestCase $this */
        expect(function () {
            app(WorkspaceMemberDeleteAction::class)->execute(
                $this->user,
                $this->sharedWorkspace,
                WorkspaceMemberDeleteRequestData::from([
                    'user_id' => $this->inviteeUser->id,
                ]),
            );
        })->toThrow(WorkspaceMemberNotFoundException::class);
    });

    test('can delete a workspace member', function () {
        /** @var \Tests\TestCase $this */
        app(WorkspaceMemberDeleteAction::class)->execute(
            $this->user,
            $this->sharedWorkspace,
            WorkspaceMemberDeleteRequestData::from([
                'user_id' => $this->viewerUser->id,
            ]),
        );

        setPermissionsTeamId($this->sharedWorkspace->id);

        expect($this->sharedWorkspace->fresh()?->hasUser($this->viewerUser))->toBeFalse();
        expect($this->viewerUser->fresh()?->hasRole('viewer'))->toBeFalse();
    });

    test('deletes only the departing member meals in this workspace and preserves checked items', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpEditorPlannedMealStoreRequestDataContext();
        $this->setUpUserPlannedMealStoreRequestDataContext();

        $plannedMealStoreAction = app(PlannedMealStoreAction::class);
        [$plannedMeal] = $plannedMealStoreAction->execute(
            $this->editorUser,
            $this->sharedWorkspace,
            $this->editorPlannedMealStoreRequestData,
        );
        [$retainedMeal] = $plannedMealStoreAction->execute(
            $this->user,
            $this->sharedWorkspace,
            $this->userPlannedMealStoreRequestData,
        );
        $personalMeal = $plannedMeal->replicate();
        $defaultWorkspace = $this->editorUser->defaultWorkspace();
        $this->assertNotNull($defaultWorkspace);
        $personalMeal->workspace_id = $defaultWorkspace->id;
        $personalMeal->save();

        $checkedIngredient = ShoppingListPlannedMealIngredient::query()
            ->where('planned_meal_id', $retainedMeal->id)
            ->firstOrFail();
        $checkedIngredient->is_checked = true;
        $checkedIngredient->save();
        assertDatabaseHas('shopping_list_planned_meal_ingredients', ['planned_meal_id' => $plannedMeal->id]);

        app(WorkspaceMemberDeleteAction::class)->execute(
            $this->user,
            $this->sharedWorkspace,
            WorkspaceMemberDeleteRequestData::from(['user_id' => $this->editorUser->id]),
        );

        assertDatabaseMissing('planned_meals', ['id' => $plannedMeal->id]);
        assertDatabaseMissing('shopping_list_planned_meal_ingredients', ['planned_meal_id' => $plannedMeal->id]);
        assertDatabaseHas('planned_meals', ['id' => $retainedMeal->id]);
        assertDatabaseHas('planned_meals', ['id' => $personalMeal->id]);
        assertDatabaseHas('recipes', ['id' => $plannedMeal->recipe_id]);
        assertDatabaseHas('shopping_list_planned_meal_ingredients', [
            'planned_meal_id' => $retainedMeal->id,
            'ingredient_id' => $checkedIngredient->ingredient_id,
            'is_checked' => true,
        ]);
    });

    test('retains shared access and roles through another common workspace', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpEditorPlannedMealStoreRequestDataContext();
        $otherWorkspace = app(WorkspaceStoreAction::class)->execute(
            $this->user,
            $this->storeSharedWorkspaceRequestData,
        );
        $otherWorkspace->users()->attach($this->editorUser, ['joined_at' => now()]);
        $otherWorkspace->giveEditorPermissions($this->editorUser);

        $plannedMealStoreAction = app(PlannedMealStoreAction::class);
        $plannedMealStoreAction->execute(
            $this->editorUser,
            $this->sharedWorkspace,
            $this->editorPlannedMealStoreRequestData,
        );
        [$retainedMeal] = $plannedMealStoreAction->execute(
            $this->editorUser,
            $otherWorkspace,
            $this->editorPlannedMealStoreRequestData,
        );
        app(WorkspaceMemberDeleteAction::class)->execute(
            $this->user,
            $this->sharedWorkspace,
            WorkspaceMemberDeleteRequestData::from(['user_id' => $this->editorUser->id]),
        );

        expect($this->user->can('view', $this->editorRecipe))->toBeTrue();
        expect($otherWorkspace->getUserRole($this->editorUser))->toBe('editor');
        expect($this->sharedWorkspace->getUserRole($this->editorUser))->toBeNull();
        $retainedMeal->delete();
        expect($this->user->can('view', $this->editorRecipe))->toBeFalse();
    });

    test('rolls back membership and shopping changes after a deletion observer fails', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpEditorPlannedMealStoreRequestDataContext();
        [$plannedMeal] = app(PlannedMealStoreAction::class)->execute(
            $this->editorUser,
            $this->sharedWorkspace,
            $this->editorPlannedMealStoreRequestData,
        );
        PlannedMeal::deleted(function () {
            throw new RuntimeException('observer failure');
        });

        expect(
            fn () => app(WorkspaceMemberDeleteAction::class)->execute(
                $this->user,
                $this->sharedWorkspace,
                WorkspaceMemberDeleteRequestData::from(['user_id' => $this->editorUser->id]),
            ),
        )->toThrow(RuntimeException::class, 'observer failure');

        expect($this->sharedWorkspace->hasUser($this->editorUser))->toBeTrue();
        expect($this->sharedWorkspace->getUserRole($this->editorUser))->toBe('editor');
        assertDatabaseHas('planned_meals', ['id' => $plannedMeal->id]);
        assertDatabaseHas('shopping_list_planned_meal_ingredients', ['planned_meal_id' => $plannedMeal->id]);
    });

    test('removes originals and copies of a departing author’s recipes but keeps the recipes', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpUserPlannedMealStoreRequestDataContext();
        $this->setUpEditorPlannedMealStoreRequestDataContext();
        $workspace = $this->sharedWorkspace;
        $store = app(PlannedMealStoreAction::class);
        [$ownerMeal] = $store->execute($this->user, $workspace, $this->userPlannedMealStoreRequestData);
        [$editorMeal] = $store->execute($this->editorUser, $workspace, $this->editorPlannedMealStoreRequestData);
        $targetDate = $ownerMeal->planned_date->copy()->addWeek()->toDateString();
        $copyRequest = PlannedMealCopyRequestData::from([
            'planned_meals' => [$ownerMeal->id, $editorMeal->id],
            'planned_date' => $targetDate,
        ]);

        app(PlannedMealCopyAction::class)->execute($this->user, $workspace, $copyRequest);
        $recipe = $editorMeal->recipe;
        expect($this->user->can('view', $recipe))->toBeTrue();
        expect($workspace->plannedMeals()->where('recipe_id', $recipe->id)->count())->toBe(2);

        $leaveRequest = WorkspaceMemberDeleteRequestData::from(['user_id' => $this->editorUser->id]);
        app(WorkspaceMemberDeleteAction::class)->execute($this->editorUser, $workspace, $leaveRequest);

        expect($workspace->plannedMeals()->count())->toBe(2);
        expect($workspace->plannedMeals()->where('recipe_id', $recipe->id)->exists())->toBeFalse();
        expect($this->user->can('view', $recipe))->toBeFalse();
        expect($recipe->fresh())->not->toBeNull();
    });
});
