<?php

namespace App\Data\Resources\ShoppingList;

use App\Models\User;
use App\Models\Workspace;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class ShoppingListPermissionsData extends Data
{
    public function __construct(public bool $create_workspace, public bool $update_shopping_list) {}

    public static function fromModel(Workspace $workspace, User $user): self
    {
        return new self(
            create_workspace: $user->can('create', Workspace::class),
            update_shopping_list: $user->can('editPlanning', $workspace),
        );
    }
}
