<?php

namespace App\Data\Resources\Workspace;

use App\Models\User;
use App\Models\Workspace;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class WorkspacePagePermissionsData extends Data
{
    public function __construct(public bool $create_workspace) {}

    public static function fromModel(User $user): self
    {
        return new self(create_workspace: $user->can('create', Workspace::class));
    }
}
