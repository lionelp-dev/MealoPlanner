<?php

namespace App\Data\Resources\Workspace\Entities;

use App\Models\User;
use App\Models\Workspace;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class WorkspaceMemberPermissionsData extends Data
{
    public function __construct(public bool $manage) {}

    public static function fromModel(User $member, Workspace $workspace, User $user): self
    {
        return new self(manage: $user->can('manageMember', [$workspace, $member]));
    }
}
