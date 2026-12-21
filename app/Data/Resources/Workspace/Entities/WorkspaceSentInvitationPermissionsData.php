<?php

namespace App\Data\Resources\Workspace\Entities;

use App\Models\User;
use App\Models\WorkspaceInvitation;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class WorkspaceSentInvitationPermissionsData extends Data
{
    public function __construct(public bool $delete) {}

    public static function fromModel(WorkspaceInvitation $workspaceInvitation, User $user): self
    {
        return new self(delete: $user->can('delete', $workspaceInvitation));
    }
}
