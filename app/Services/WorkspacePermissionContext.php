<?php

namespace App\Services;

use App\Models\User;

final class WorkspacePermissionContext
{
    public static function activate(User $user, int|string|null $id): void
    {
        setPermissionsTeamId($id);
        $user->unsetRelation('roles')->unsetRelation('permissions');
    }

    /**
     * @template T
     *
     * @param  callable(): T  $operation
     * @return T
     */
    public static function run(User $user, ?int $id, callable $operation): mixed
    {
        $previous = getPermissionsTeamId();
        self::activate($user, $id);
        try {
            return $operation();
        } finally {
            self::activate($user, $previous);
        }
    }
}
