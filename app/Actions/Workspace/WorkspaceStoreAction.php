<?php

namespace App\Actions\Workspace;

use App\Data\Requests\Workspace\WorkspaceStoreRequestData;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class WorkspaceStoreAction
{
    /**
     * Create a new workspace.
     */
    public function execute(User $user, WorkspaceStoreRequestData $workspaceStoreRequestData): Workspace
    {
        Gate::forUser($user)->authorize('create', Workspace::class);

        return DB::transaction(function () use ($user, $workspaceStoreRequestData): Workspace {
            return Workspace::create([
                'name' => $workspaceStoreRequestData->name,
                'owner_id' => $user->id,
                'is_personal' => $workspaceStoreRequestData->is_personal,
                'is_default' => false,
            ]);
        });
    }
}
