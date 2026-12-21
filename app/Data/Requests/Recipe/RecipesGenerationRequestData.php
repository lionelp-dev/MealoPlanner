<?php

namespace App\Data\Requests\Recipe;

use App\Enums\MealTimeEnum;
use App\Enums\RecipeDietEnum;
use App\Enums\RecipeRestrictionEnum;
use Illuminate\Validation\Rule;
use Spatie\LaravelData\Attributes\MapOutputName;
use Spatie\LaravelData\Data;

class RecipesGenerationRequestData extends Data
{
    /**
     * @param  list<string>  $meal_times
     * @param  list<string>  $restrictions
     * @param  list<string>  $styles
     */
    public function __construct(
        public ?string $prompt = null,
        #[MapOutputName('selected_meal_times')] public array $meal_times = [],
        public ?string $diet = null,
        public array $styles = [],
        public ?string $effort = null,
        public array $restrictions = [],
    ) {}

    /** @return array<string, mixed> */
    public static function rules(): array
    {
        return [
            'prompt' => 'nullable|string|max:5000',
            'diet' => ['nullable', 'string', Rule::enum(RecipeDietEnum::class)],
            'restrictions' => 'sometimes|array|list|max:2',
            'restrictions.*' => ['string', 'distinct', Rule::enum(RecipeRestrictionEnum::class)],
            'styles' => 'sometimes|array|list|max:6',
            'styles.*' => 'string|max:5000|distinct',
            'effort' => 'nullable|string|max:5000',
            'meal_times' => 'sometimes|array|list|max:4',
            'meal_times.*' => ['string', Rule::in(MealTimeEnum::values()), 'distinct'],
        ];
    }
}
