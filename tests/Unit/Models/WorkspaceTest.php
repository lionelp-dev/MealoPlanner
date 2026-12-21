<?php

namespace Tests\Unit\Models;

use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Collection;
use RuntimeException;
use Spatie\Permission\Models\Role;

function makePermissionWorkspace(): Workspace
{
    $workspace = new Workspace;
    $workspace->id = 100;

    return $workspace;
}

describe('Workspace', function () {
    test('returns null for an empty role collection', function () {
        $user = new User;
        $user->setRelation('roles', new Collection);
        expect(Workspace::loadedRole($user))->toBeNull();
    });

    test('returns the loaded owner role', function () {
        $user = new User;
        $user->setRelation('roles', new Collection([new Role(['name' => 'owner'])]));

        expect(Workspace::loadedRole($user))->toBe('owner');
    });

    test('returns the loaded editor role', function () {
        $user = new User;
        $user->setRelation('roles', new Collection([new Role(['name' => 'editor'])]));

        expect(Workspace::loadedRole($user))->toBe('editor');
    });

    test('returns the loaded viewer role', function () {
        $user = new User;
        $user->setRelation('roles', new Collection([new Role(['name' => 'viewer'])]));

        expect(Workspace::loadedRole($user))->toBe('viewer');
    });

    test('returns the loaded custom role', function () {
        $user = new User;
        $user->setRelation('roles', new Collection([new Role(['name' => 'custom'])]));

        expect(Workspace::loadedRole($user))->toBe('custom');
    });

    test('uses the first role without changing the order', function () {
        $user = new User;
        $roles = new Collection([new Role(['name' => 'viewer']), new Role(['name' => 'owner'])]);
        $user->setRelation('roles', $roles);
        expect(Workspace::loadedRole($user))->toBe('viewer');
        expect($user->roles->pluck('name')->all())->toBe(['viewer', 'owner']);
    });

    test('returns null when the first role has no name', function () {
        $user = new User;
        $user->setRelation('roles', new Collection([new Role, new Role(['name' => 'viewer'])]));
        expect(Workspace::loadedRole($user))->toBeNull();
    });

    test('clears stale membership and authorization data before reading', function () {
        $workspace = makePermissionWorkspace();
        $user = new User;
        $workspace->setRelation('users', new Collection([$user]));
        $user->setRelation('roles', new Collection);
        $user->setRelation('permissions', new Collection);
        setPermissionsTeamId(7);

        $result = $workspace->readPermissions($user, function () use ($workspace, $user) {
            expect(getPermissionsTeamId())->toBe(100);
            expect($workspace->relationLoaded('users'))->toBeFalse();
            expect($user->relationLoaded('roles'))->toBeFalse();
            expect($user->relationLoaded('permissions'))->toBeFalse();

            return false;
        });

        expect($result)->toBeFalse();
        expect(getPermissionsTeamId())->toBe(7);
        expect($workspace->readPermissions($user, fn () => null))->toBeNull();
    });

    test('reads membership by identifier from the loaded collection', function () {
        $workspace = makePermissionWorkspace();
        $user = new User;
        $user->id = 100;
        $other = new User;
        $other->id = 200;

        $workspace->readPermissions($user, function () use ($workspace, $user, $other) {
            $workspace->setRelation('users', new Collection([$user]));
            expect($workspace->hasUser($user))->toBeTrue();
            expect($workspace->hasUser(clone $user))->toBeTrue();
            expect($workspace->hasUser($other))->toBeFalse();
        });
    });

    test('denies non members before looking up permissions', function () {
        $workspace = makePermissionWorkspace();
        $user = new User;
        $user->id = 100;

        $workspace->readPermissions($user, function () use ($workspace, $user) {
            $workspace->setRelation('users', new Collection);
            expect($workspace->hasUser($user))->toBeFalse();
            expect($workspace->permits($user, 'planning.edit'))->toBeFalse();
            expect($workspace->permits($user, 'workspace.manage'))->toBeFalse();
            expect($workspace->permits($user, 'unknown'))->toBeFalse();
        });
    });

    test('restores the outer workspace after a nested reader fails', function () {
        $workspace = makePermissionWorkspace();
        $inner = new Workspace;
        $inner->id = 100;
        $user = new User;
        setPermissionsTeamId(null);

        $workspace->readPermissions($user, function () use ($inner, $user) {
            expect(
                fn () => $inner->readPermissions($user, function () {
                    expect(getPermissionsTeamId())->toBe(100);
                    throw new RuntimeException('failed');
                }),
            )->toThrow(RuntimeException::class, 'failed');
            expect(getPermissionsTeamId())->toBe(100);
        });
        expect(getPermissionsTeamId())->toBeNull();
    });
});
