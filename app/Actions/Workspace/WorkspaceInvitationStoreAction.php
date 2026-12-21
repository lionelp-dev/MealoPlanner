<?php

namespace App\Actions\Workspace;

use App\Data\Requests\Workspace\WorkspaceInvitationStoreRequestData;
use App\Exceptions\Workspace\WorkspaceInviteAuthorizationException;
use App\Exceptions\Workspace\WorkspaceMemberAlreadyExistsException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationAlreadyExistsException;
use App\Mail\WorkspaceInvitationMail;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceInvitation;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Mail;

class WorkspaceInvitationStoreAction
{
    /**
     * Create a new workspace invitation.
     */
    public function execute(
        User $user,
        Workspace $workspace,
        WorkspaceInvitationStoreRequestData $workspaceInvitationStoreRequestData,
    ): WorkspaceInvitation {
        if (
            ! in_array($workspaceInvitationStoreRequestData->role, ['editor', 'viewer'], true) ||
            $workspaceInvitationStoreRequestData->workspace_id !== $workspace->id
        ) {
            throw new WorkspaceInviteAuthorizationException;
        }
        $existingUser = User::where('email', $workspaceInvitationStoreRequestData->email)->first();
        $workspaceInvitation = DB::transaction(function () use (
            $workspace,
            $user,
            $existingUser,
            $workspaceInvitationStoreRequestData,
        ) {
            $workspace = Workspace::query()->lockForUpdate()->findOrFail($workspace->id);
            Gate::forUser($user)->authorize('invite', $workspace);
            $existingInvitation = WorkspaceInvitation::where('workspace_id', $workspace->id)
                ->where('email', $workspaceInvitationStoreRequestData->email)
                ->where('expires_at', '>', now())
                ->exists();

            if ($existingInvitation) {
                throw new WorkspaceInvitationAlreadyExistsException;
            }

            if ($existingUser && $workspace->hasUser($existingUser)) {
                throw new WorkspaceMemberAlreadyExistsException;
            }

            return WorkspaceInvitation::create([
                'workspace_id' => $workspace->id,
                'email' => $workspaceInvitationStoreRequestData->email,
                'role' => $workspaceInvitationStoreRequestData->role,
                'invited_by' => $user->id,
            ]);
        });

        $fallbackLocale = config('app.fallback_locale');
        $locale = $existingUser->locale ?? ($user->locale ?? (is_string($fallbackLocale) ? $fallbackLocale : 'fr'));

        Mail::to($workspaceInvitationStoreRequestData->email)
            ->locale($locale)
            ->send(new WorkspaceInvitationMail(invitation: $workspaceInvitation));

        return $workspaceInvitation;
    }
}
