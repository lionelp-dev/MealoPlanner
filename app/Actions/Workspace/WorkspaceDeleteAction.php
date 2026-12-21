<?php

namespace App\Actions\Workspace;

use App\Models\User;
use App\Models\Workspace;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class WorkspaceDeleteAction
{
    /**
     * Delete a workspace and clean up all associated data including Spatie permissions.
     */
    public function execute(User $user, Workspace $workspace): void
    {
        Gate::forUser($user)->authorize('delete', $workspace);

        DB::transaction(function () use ($workspace) {
            $members = $workspace->users()->get();

            foreach ($members as $member) {
                $workspace->removeUserPermissions($member);
            }

            $workspace->delete();
        });
    }
}
