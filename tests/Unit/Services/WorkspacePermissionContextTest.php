<?php

namespace Tests\Unit\Services;

use App\Models\User;
use App\Services\WorkspacePermissionContext;
use Illuminate\Database\Eloquent\Collection;
use RuntimeException;

describe('WorkspacePermissionContext', function () {
    test('changes the team and clears only authorization relations', function () {
        $user = new User;
        $user->setRelation('roles', new Collection);
        $user->setRelation('permissions', new Collection);
        $user->setRelation('workspaces', new Collection);

        WorkspacePermissionContext::activate($user, 12);

        expect(getPermissionsTeamId())->toBe(12);
        expect($user->relationLoaded('roles'))->toBeFalse();
        expect($user->relationLoaded('permissions'))->toBeFalse();
        expect($user->relationLoaded('workspaces'))->toBeTrue();

        WorkspacePermissionContext::activate($user, null);
        expect(getPermissionsTeamId())->toBeNull();
    });

    test('returns the result and discards permissions loaded during the operation', function () {
        $user = new User;
        setPermissionsTeamId(null);

        $result = WorkspacePermissionContext::run($user, 42, function () use ($user) {
            expect(getPermissionsTeamId())->toBe(42);
            $user->setRelation('roles', new Collection);
            $user->setRelation('permissions', new Collection);

            return $user;
        });

        expect($result)->toBe($user);
        expect(getPermissionsTeamId())->toBeNull();
        expect($user->relationLoaded('roles'))->toBeFalse();
        expect($user->relationLoaded('permissions'))->toBeFalse();
    });

    test('restores nested teams in reverse order when an operation fails', function () {
        $user = new User;
        setPermissionsTeamId(1);
        $error = new RuntimeException('failed');

        WorkspacePermissionContext::run($user, 2, function () use ($user, $error) {
            try {
                WorkspacePermissionContext::run($user, 3, function () use ($user, $error) {
                    expect(getPermissionsTeamId())->toBe(3);
                    $user->setRelation('roles', new Collection);
                    $user->setRelation('permissions', new Collection);
                    throw $error;
                });
                throw new \LogicException('The nested exception was swallowed.');
            } catch (RuntimeException $exception) {
                expect($exception)->toBe($error);
            }

            expect(getPermissionsTeamId())->toBe(2);
            expect($user->relationLoaded('roles'))->toBeFalse();
            expect($user->relationLoaded('permissions'))->toBeFalse();
        });

        expect(getPermissionsTeamId())->toBe(1);
    });
});
