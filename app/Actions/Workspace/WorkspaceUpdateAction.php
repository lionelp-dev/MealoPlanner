<?php

namespace App\Actions\Workspace;

use App\Data\Requests\Workspace\WorkspaceUpdateRequestData;
use App\Exceptions\Workspace\WorkspaceUpdateAuthorizationException;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class WorkspaceUpdateAction
{
    /**
     * Update a workspace.
     */
    public function execute(
        User $user,
        Workspace $workspace,
        WorkspaceUpdateRequestData $workspaceUpdateRequestData,
    ): Workspace {
        if (
            $workspaceUpdateRequestData->is_personal !== null &&
            $workspaceUpdateRequestData->is_personal !== $workspace->is_personal &&
            $workspace->is_default
        ) {
            throw new WorkspaceUpdateAuthorizationException;
        }

        $convertingToPersonal = ! $workspace->is_personal && $workspaceUpdateRequestData->is_personal === true;

        Gate::forUser($user)->authorize('update', $workspace);

        return DB::transaction(function () use (
            $workspace,
            $workspaceUpdateRequestData,
            $convertingToPersonal,
        ): Workspace {
            $workspace->update(
                array_filter(
                    [
                        'name' => $workspaceUpdateRequestData->name,
                        'is_personal' => $workspaceUpdateRequestData->is_personal,
                    ],
                    fn (mixed $value) => $value !== null,
                ),
            );

            if ($convertingToPersonal) {
                $workspace->removeAllNonOwnerMembers();
                $workspace->invitations()->delete();
            }

            return $workspace;
        });
    }
}
