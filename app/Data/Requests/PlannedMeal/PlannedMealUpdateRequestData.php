<?php

namespace App\Data\Requests\PlannedMeal;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\Optional;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class PlannedMealUpdateRequestData extends Data
{
    public function __construct(
        public int $meal_time_id,
        public string $planned_date,
        #[Optional] public ?int $serving_size = null,
        // Accepted from older clients only to verify that the recipe did not change.
        #[\Spatie\TypeScriptTransformer\Attributes\Hidden] public ?string $recipe_id = null,
    ) {}

    /**
     * @return array<string, array<string>>
     */
    public static function rules(): array
    {
        return [
            'recipe_id' => ['sometimes', 'string'],
            'user_id' => ['missing'],
            'workspace_id' => ['missing'],
            'meal_time_id' => ['required', 'integer', 'exists:meal_times,id'],
            'planned_date' => ['required', 'date'],
            'serving_size' => ['sometimes', 'integer', 'min:1', 'max:255'],
        ];
    }
}
