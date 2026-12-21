<?php

namespace App\Actions\Workspace;

use App\Data\Requests\Workspace\WorkspaceInvitationDeleteRequestData;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationNotFoundException;
use App\Models\User;
use App\Models\WorkspaceInvitation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class WorkspaceInvitationDeleteAction
{
    public function execute(
        User $user,
        WorkspaceInvitationDeleteRequestData $workspaceInvitationDeleteRequestData,
    ): void {
        DB::transaction(function () use ($user, $workspaceInvitationDeleteRequestData): void {
            $workspaceInvitation =
                WorkspaceInvitation::query()
                    ->lockForUpdate()
                    ->find($workspaceInvitationDeleteRequestData->invitation) ??
                throw new WorkspaceInvitationNotFoundException;
            Gate::forUser($user)->authorize('delete', $workspaceInvitation);
            $workspaceInvitation->delete();
        });
    }
}
