<?php

namespace App\Data\Resources\PlannedMeal;

use App\Models\PlannedMeal;
use App\Models\User;
use App\Models\Workspace;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class PlannedMealPermissionsData extends Data
{
    public function __construct(
        public bool $create_workspace,
        public bool $create_planned_meal,
        public bool $update_planned_meal,
        public bool $delete_planned_meal,
        public bool $copy_planned_meal,
        public bool $generate_meal_plan,
    ) {}

    public static function fromModel(Workspace $workspace, User $user): self
    {
        $args = [PlannedMeal::class, $workspace];

        return $workspace->readPermissions(
            $user,
            fn () => new self(
                create_workspace: $user->can('create', Workspace::class),
                create_planned_meal: $user->can('create', $args),
                update_planned_meal: $user->can('move', $args),
                delete_planned_meal: $user->can('delete', $args),
                copy_planned_meal: $user->can('copy', $args),
                generate_meal_plan: $user->can('editPlanning', $workspace),
            ),
        );
    }
}
