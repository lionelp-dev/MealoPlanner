<?php

namespace App\Actions\Workspace;

use App\Data\Requests\Workspace\WorkspaceInvitationDeclineRequestData;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationNotFoundException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationRespondAuthorizationException;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceInvitation;
use Illuminate\Support\Facades\DB;

class WorkspaceInvitationDeclineAction
{
    /**
     * Decline a workspace invitation.
     */
    public function execute(
        User $user,
        WorkspaceInvitationDeclineRequestData $workspaceInvitationDeclineRequestData,
    ): bool {
        return DB::transaction(function () use ($user, $workspaceInvitationDeclineRequestData) {
            $workspaceInvitation = WorkspaceInvitation::where('token', $workspaceInvitationDeclineRequestData->token)
                ->lockForUpdate()
                ->first();

            if (! $workspaceInvitation) {
                throw new WorkspaceInvitationNotFoundException;
            }

            if (! $user->can('decline', $workspaceInvitation)) {
                throw new WorkspaceInvitationRespondAuthorizationException;
            }

            $workspaceInvitation->delete();

            return true;
        });
    }
}
