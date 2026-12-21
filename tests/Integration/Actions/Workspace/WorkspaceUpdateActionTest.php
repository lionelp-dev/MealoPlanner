<?php

namespace Tests\Integration\Actions\Workspace;

use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Actions\Workspace\WorkspaceUpdateAction;
use App\Data\Requests\Workspace\WorkspaceUpdateRequestData;
use App\Exceptions\Workspace\WorkspaceUpdateAuthorizationException;
use App\Models\PlannedMeal;

use function Pest\Laravel\assertDatabaseHas;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpPersonalWorkspaceContext();
});

describe('WorkspaceUpdateAction', function () {
    test('cannot update default workspace', function () {
        /** @var \Tests\TestCase $this */
        $defaultWorkspace = $this->user->defaultWorkspace();
        $this->assertNotNull($defaultWorkspace);

        expect(function () use ($defaultWorkspace) {
            app(WorkspaceUpdateAction::class)->execute(
                $this->user,
                $defaultWorkspace,
                WorkspaceUpdateRequestData::from([
                    ...$this->storePersonalWorkspaceRequestData->transform(),
                    'is_personal' => false,
                ]),
            );
        })->toThrow(WorkspaceUpdateAuthorizationException::class);
    });

    test('can update workspace', function () {
        /** @var \Tests\TestCase $this */
        $this->personalWorkspace = app(WorkspaceUpdateAction::class)->execute(
            $this->user,
            $this->personalWorkspace,
            WorkspaceUpdateRequestData::from([
                ...$this->storePersonalWorkspaceRequestData->transform(),
                'name' => 'any update workspace',
            ]),
        );

        $this->personalWorkspace->fresh();

        assertDatabaseHas('workspaces', [
            'id' => $this->personalWorkspace->id,
            'owner_id' => $this->personalWorkspace->owner_id,
            'name' => 'any update workspace',
            'is_default' => false,
            'is_personal' => true,
        ]);
    });

    test('dispatches the deleted event for each member meal when converting to personal', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpSharedWorkspaceContext();
        $this->setUpEditorPlannedMealStoreRequestDataContext();

        [$plannedMeal] = app(PlannedMealStoreAction::class)->execute(
            $this->editorUser,
            $this->sharedWorkspace,
            $this->editorPlannedMealStoreRequestData,
        );
        $nextWeek = $plannedMeal->replicate();
        $nextWeek->planned_date = $plannedMeal->planned_date->copy()->addWeek();
        $nextWeek->save();

        $deletedMealIds = [];
        PlannedMeal::deleted(function (PlannedMeal $plannedMeal) use (&$deletedMealIds): void {
            $deletedMealIds[] = $plannedMeal->id;
        });

        app(WorkspaceUpdateAction::class)->execute(
            $this->user,
            $this->sharedWorkspace,
            WorkspaceUpdateRequestData::from(['is_personal' => true]),
        );

        expect($deletedMealIds)->toBe([$plannedMeal->id, $nextWeek->id]);
    });
});
