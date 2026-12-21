<?php

namespace Database\Seeders;

use App\Actions\Recipes\StarterRecipesDispatchAction;
use App\Models\User;
use Illuminate\Database\Seeder;

class StarterRecipesSeeder extends Seeder
{
    private const RECIPES_PER_MEAL_TIME = 10;

    public function __construct(private User $user, private bool $imageGeneration = true) {}

    public function run(): void
    {
        app(StarterRecipesDispatchAction::class)->execute(
            $this->user,
            self::RECIPES_PER_MEAL_TIME,
            $this->imageGeneration,
        );
    }
}
