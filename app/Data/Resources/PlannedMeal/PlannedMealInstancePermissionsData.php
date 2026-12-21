<?php

namespace App\Data\Resources\PlannedMeal;

use App\Models\PlannedMeal;
use App\Models\User;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class PlannedMealInstancePermissionsData extends Data
{
    public function __construct(public bool $update_serving_size) {}

    public static function fromModel(PlannedMeal $plannedMeal, User $user, bool $canMove): self
    {
        return new self(update_serving_size: $canMove && $user->can('ownsPortions', $plannedMeal));
    }
}
