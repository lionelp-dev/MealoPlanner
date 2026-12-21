<?php

namespace Tests\Integration\Services;

use App\Actions\Workspace\WorkspaceGetCurrentAction;
use App\Data\Resources\Workspace\Entities\WorkspaceResourceData;
use App\Services\WorkspacePermissionContext;
use RuntimeException;
use Symfony\Component\HttpKernel\Exception\HttpException;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
});

describe('WorkspacePermissionContext', function () {
    test('restores the previous permission scope after a nested exception', function () {
        /** @var \Tests\TestCase $this */
        $user = $this->viewerUser;
        $personalWorkspace = $user->defaultWorkspace();
        $this->assertNotNull($personalWorkspace);
        $previousTeamId = getPermissionsTeamId();
        $sharedWorkspaceId = $this->sharedWorkspace->id;

        $failInSharedWorkspace = function () use ($user, $sharedWorkspaceId) {
            WorkspacePermissionContext::run($user, $sharedWorkspaceId, function () use ($user) {
                expect($user->hasPermissionTo('planning.edit'))->toBeFalse();
                throw new RuntimeException('restore');
            });
        };

        WorkspacePermissionContext::run($user, $personalWorkspace->id, function () use (
            $user,
            $personalWorkspace,
            $failInSharedWorkspace,
        ) {
            expect($user->can('editPlanning', $personalWorkspace))->toBeTrue();

            expect($failInSharedWorkspace)->toThrow(RuntimeException::class, 'restore');

            expect(getPermissionsTeamId())->toBe($personalWorkspace->id);
        });

        expect(getPermissionsTeamId())->toBe($previousTeamId);
    });

    test('clears loaded roles and permissions when a nested scope throws', function () {
        /** @var \Tests\TestCase $this */
        $user = $this->viewerUser;
        $personalWorkspace = $user->defaultWorkspace();
        $this->assertNotNull($personalWorkspace);
        $sharedWorkspaceId = $this->sharedWorkspace->id;
        $loadRelationsAndFail = function () use ($user) {
            $user->load('roles', 'permissions');
            throw new RuntimeException('restore');
        };

        WorkspacePermissionContext::run($user, $personalWorkspace->id, function () use (
            $user,
            $sharedWorkspaceId,
            $loadRelationsAndFail,
        ) {
            $user->load('roles', 'permissions');

            expect(fn () => WorkspacePermissionContext::run($user, $sharedWorkspaceId, $loadRelationsAndFail))->toThrow(
                RuntimeException::class,
                'restore',
            );

            expect($user->relationLoaded('roles'))->toBeFalse();
            expect($user->relationLoaded('permissions'))->toBeFalse();
        });
    });

    test('serializes shared permissions without changing the personal workspace role', function () {
        /** @var \Tests\TestCase $this */
        $user = $this->viewerUser;
        $personalWorkspace = $user->defaultWorkspace();
        $this->assertNotNull($personalWorkspace);
        $previousTeamId = getPermissionsTeamId();

        WorkspacePermissionContext::run($user, $personalWorkspace->id, function () use ($user, $personalWorkspace) {
            $workspaceResourceData = WorkspaceResourceData::fromModel($this->sharedWorkspace, $user);
            expect($workspaceResourceData->can->leave)->toBeTrue();
            expect(getPermissionsTeamId())->toBe($personalWorkspace->id);
            expect($user->hasRole('owner'))->toBeTrue();
        });
        expect(getPermissionsTeamId())->toBe($previousTeamId);
    });

    test('never falls back to an arbitrary shared workspace', function () {
        /** @var \Tests\TestCase $this */
        $this->user->workspaces()->detach($this->user->defaultWorkspace());
        session(['current_workspace_id' => -1]);
        expect(fn () => app(WorkspaceGetCurrentAction::class)($this->user))->toThrow(HttpException::class);
    });

    test('loads role badges and permissions without querying per member', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpOtherUserContext();
        $workspace = $this->sharedWorkspace;
        $countWorkspaceQueries = function () use ($workspace) {
            /** @var \Tests\TestCase $this */
            $connection = $workspace->getConnection();
            $connection->flushQueryLog();
            $connection->enableQueryLog();
            try {
                WorkspaceResourceData::fromModel($workspace, $this->user)->transform();

                return count($connection->getQueryLog());
            } finally {
                $connection->disableQueryLog();
            }
        };

        $initialQueryCount = $countWorkspaceQueries();
        $workspace->users()->attach($this->otherUser, ['joined_at' => now()]);
        $workspace->giveEditorPermissions($this->otherUser);

        expect($countWorkspaceQueries())->toBeLessThanOrEqual($initialQueryCount);
    });
});
