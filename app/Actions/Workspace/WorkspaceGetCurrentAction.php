<?php

namespace App\Actions\Workspace;

use App\Models\User;
use App\Models\Workspace;

class WorkspaceGetCurrentAction
{
    public function __invoke(User $user): Workspace
    {
        $currentWorkspaceId = session('current_workspace_id');

        if ($currentWorkspaceId) {
            $workspace = $user->workspaces()->where('workspaces.id', $currentWorkspaceId)->first();

            if ($workspace) {
                return $workspace;
            }
        }

        $defaultWorkspace = $user->defaultWorkspace();
        abort_unless($defaultWorkspace !== null, 403);
        session(['current_workspace_id' => $defaultWorkspace->id]);

        return $defaultWorkspace;
    }
}
