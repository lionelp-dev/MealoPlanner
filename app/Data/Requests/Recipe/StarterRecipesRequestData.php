<?php

namespace App\Data\Requests\Recipe;

use App\Enums\MealTimeEnum;
use Spatie\LaravelData\Data;

class StarterRecipesRequestData extends Data
{
    public function __construct(
        public MealTimeEnum $meal_time,
        public int $count,
    ) {}
}
