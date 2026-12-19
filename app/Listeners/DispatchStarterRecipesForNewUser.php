<?php

namespace App\Listeners;

use App\Actions\Recipes\StarterRecipesDispatchAction;
use App\Models\User;
use Illuminate\Auth\Events\Registered;

class DispatchStarterRecipesForNewUser
{
    public function __construct(
        private readonly StarterRecipesDispatchAction $starterRecipesDispatchAction,
    ) {}

    public function handle(Registered $event): void
    {
        $user = $event->user;

        if (! $user instanceof User) {
            return;
        }

        $this->starterRecipesDispatchAction->execute($user);
    }
}
