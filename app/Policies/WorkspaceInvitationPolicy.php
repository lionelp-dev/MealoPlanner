<?php

namespace App\Policies;

use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationCancelAuthorizationException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationRespondAuthorizationException;
use App\Models\User;
use App\Models\WorkspaceInvitation;
use Illuminate\Auth\Access\Response;

class WorkspaceInvitationPolicy
{
    public function delete(User $user, WorkspaceInvitation $workspaceInvitation): Response
    {
        return $workspaceInvitation->workspace && $user->can('invite', $workspaceInvitation->workspace)
            ? Response::allow()
            : Response::deny(WorkspaceInvitationCancelAuthorizationException::message());
    }

    public function accept(User $user, WorkspaceInvitation $workspaceInvitation): Response
    {
        return $this->view($user, $workspaceInvitation)->allowed() &&
            ! $workspaceInvitation->isExpired() &&
            $workspaceInvitation->workspace &&
            ! $workspaceInvitation->workspace->is_personal &&
            ! $workspaceInvitation->workspace->is_default &&
            in_array($workspaceInvitation->role, ['editor', 'viewer'], true) &&
            ! ($workspaceInvitation->workspace->relationLoaded('users')
                ? $workspaceInvitation->workspace->users->contains($user)
                : $workspaceInvitation->workspace->hasUser($user))
            ? Response::allow()
            : Response::deny(WorkspaceInvitationRespondAuthorizationException::message());
    }

    public function decline(User $user, WorkspaceInvitation $workspaceInvitation): Response
    {
        return $this->view($user, $workspaceInvitation);
    }

    public function view(User $user, WorkspaceInvitation $workspaceInvitation): Response
    {
        return $user->hasVerifiedEmail() && $user->email === $workspaceInvitation->email
            ? Response::allow()
            : Response::deny(WorkspaceInvitationRespondAuthorizationException::message());
    }
}
