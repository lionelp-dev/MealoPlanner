<?php

namespace App\Policies;

use App\Exceptions\ShoppingList\ShoppingListUpdateAuthorizationException;
use App\Models\ShoppingList;
use App\Models\User;
use Illuminate\Auth\Access\Response;

class ShoppingListPolicy
{
    public function view(User $user, ShoppingList $shoppingList): bool
    {
        return $shoppingList->workspace && $user->can('view', $shoppingList->workspace);
    }

    public function update(User $user, ShoppingList $shoppingList): Response
    {
        return $shoppingList->workspace && $user->can('editPlanning', $shoppingList->workspace)
            ? Response::allow()
            : Response::deny(ShoppingListUpdateAuthorizationException::message());
    }
}
