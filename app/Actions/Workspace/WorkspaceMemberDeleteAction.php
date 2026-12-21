<?php

namespace App\Actions\Workspace;

use App\Data\Requests\Workspace\WorkspaceMemberDeleteRequestData;
use App\Exceptions\Workspace\WorkspaceMemberNotFoundException;
use App\Exceptions\Workspace\WorkspaceOwnerRemoveAuthorizationException;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class WorkspaceMemberDeleteAction
{
    /**
     * Remove a member from a workspace.
     */
    public function execute(
        User $user,
        Workspace $workspace,
        WorkspaceMemberDeleteRequestData $workspaceMemberDeleteRequestData,
    ): void {
        /** @var User $targetUser */
        $targetUser = User::query()->findOrFail($workspaceMemberDeleteRequestData->user_id);

        if ($workspace->owner_id === $targetUser->id) {
            throw new WorkspaceOwnerRemoveAuthorizationException;
        }

        if (! $workspace->hasUser($targetUser)) {
            throw new WorkspaceMemberNotFoundException;
        }

        if ($user->is($targetUser)) {
            Gate::forUser($user)->authorize('leave', $workspace);
        } else {
            Gate::forUser($user)->authorize('manageMember', [$workspace, $targetUser]);
        }

        DB::transaction(function () use ($workspace, $targetUser): void {
            $workspace->removeMember($targetUser);
        });
    }
}
