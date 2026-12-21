<?php

namespace App\Data\Resources\Workspace\Entities;

use App\Models\User;
use App\Models\Workspace;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class WorkspacePermissionsData extends Data
{
    public function __construct(
        public bool $update,
        public bool $delete,
        public bool $invite,
        public bool $manage_members,
        public bool $leave,
    ) {}

    public static function fromModel(Workspace $workspace, User $user): self
    {
        return new self(
            update: $user->can('update', $workspace),
            delete: $user->can('delete', $workspace),
            invite: $user->can('invite', $workspace),
            manage_members: $user->can('manageMember', $workspace),
            leave: $user->can('leave', $workspace),
        );
    }
}
