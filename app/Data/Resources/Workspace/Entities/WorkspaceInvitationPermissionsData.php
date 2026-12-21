<?php

namespace App\Data\Resources\Workspace\Entities;

use App\Models\User;
use App\Models\WorkspaceInvitation;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class WorkspaceInvitationPermissionsData extends Data
{
    public function __construct(public bool $accept, public bool $decline) {}

    public static function fromModel(WorkspaceInvitation $workspaceInvitation, User $user): self
    {
        return new self(
            accept: $user->can('accept', $workspaceInvitation),
            decline: $user->can('decline', $workspaceInvitation),
        );
    }
}
