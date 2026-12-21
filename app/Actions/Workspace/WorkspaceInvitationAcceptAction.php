<?php

namespace App\Actions\Workspace;

use App\Data\Requests\Workspace\WorkspaceInvitationAcceptRequestData;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationExpiredException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationNotFoundException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationRespondAuthorizationException;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceInvitation;
use Illuminate\Support\Facades\DB;

class WorkspaceInvitationAcceptAction
{
    /**
     * Accept a workspace invitation.
     */
    public function execute(
        User $user,
        WorkspaceInvitationAcceptRequestData $workspaceInvitationAcceptRequestData,
    ): bool {
        return DB::transaction(function () use ($user, $workspaceInvitationAcceptRequestData) {
            $workspaceInvitation = WorkspaceInvitation::where('token', $workspaceInvitationAcceptRequestData->token)
                ->lockForUpdate()
                ->first();

            if (! $workspaceInvitation) {
                throw new WorkspaceInvitationNotFoundException;
            }

            if (! $user->can('view', $workspaceInvitation)) {
                throw new WorkspaceInvitationRespondAuthorizationException;
            }

            if ($workspaceInvitation->isExpired()) {
                throw new WorkspaceInvitationExpiredException;
            }

            if (! $user->can('accept', $workspaceInvitation)) {
                throw new WorkspaceInvitationRespondAuthorizationException;
            }
            $workspaceInvitation->workspace?->users()->attach($user->id, [
                'joined_at' => now(),
            ]);

            match ($workspaceInvitation->role) {
                'editor' => $workspaceInvitation->workspace?->giveEditorPermissions($user),
                'viewer' => $workspaceInvitation->workspace?->giveViewerPermissions($user),
            };

            $workspaceInvitation->delete();

            return true;
        });
    }
}
