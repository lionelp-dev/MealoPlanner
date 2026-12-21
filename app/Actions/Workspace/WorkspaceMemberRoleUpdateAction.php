<?php

namespace App\Actions\Workspace;

use App\Data\Requests\Workspace\WorkspaceMemberRoleUpdateRequestData;
use App\Exceptions\Workspace\WorkspaceMemberNotFoundException;
use App\Exceptions\Workspace\WorkspaceOwnerRoleChangeAuthorizationException;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use InvalidArgumentException;

class WorkspaceMemberRoleUpdateAction
{
    /**
     * Update a member's role in a workspace.
     */
    public function execute(
        User $user,
        Workspace $workspace,
        WorkspaceMemberRoleUpdateRequestData $workspaceMemberRoleUpdateRequestData,
    ): void {
        /** @var User $targetUser */
        $targetUser = User::query()->findOrFail($workspaceMemberRoleUpdateRequestData->user_id);

        if ($workspace->owner_id === $targetUser->id) {
            throw new WorkspaceOwnerRoleChangeAuthorizationException;
        }

        if (! $workspace->hasUser($targetUser)) {
            throw new WorkspaceMemberNotFoundException;
        }

        Gate::forUser($user)->authorize('manageMember', [$workspace, $targetUser]);

        DB::transaction(function () use ($workspace, $targetUser, $workspaceMemberRoleUpdateRequestData): void {
            match ($workspaceMemberRoleUpdateRequestData->role) {
                'editor' => $workspace->giveEditorPermissions($targetUser),
                'viewer' => $workspace->giveViewerPermissions($targetUser),
                default => throw new InvalidArgumentException(
                    'Invalid role: '.$workspaceMemberRoleUpdateRequestData->role,
                ),
            };
        });
    }
}
