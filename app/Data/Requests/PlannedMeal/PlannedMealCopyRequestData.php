<?php

namespace App\Data\Requests\PlannedMeal;

use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class PlannedMealCopyRequestData extends Data
{
    public function __construct(
        /** @var int[] */
        public array $planned_meals,
        public string $planned_date,
    ) {}

    /**
     * @return array<string, array<string>>
     */
    public static function rules(): array
    {
        return [
            'planned_date' => ['required', 'date_format:Y-m-d'],
            'planned_meals' => ['required', 'array'],
            'planned_meals.*' => ['integer', 'distinct'],
        ];
    }
}
