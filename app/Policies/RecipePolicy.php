<?php

namespace App\Policies;

use App\Exceptions\Recipe\RecipeDeleteAuthorizationException;
use App\Exceptions\Recipe\RecipeUpdateAuthorizationException;
use App\Models\Recipe;
use App\Models\User;
use Illuminate\Auth\Access\Response;
use Illuminate\Database\Eloquent\Builder;

class RecipePolicy
{
    /**
     * Determine whether the user can view any models.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, Recipe $recipe): bool
    {
        // Propriétaire de la recette
        if ($user->id === $recipe->user_id) {
            return true;
        }

        // Recette utilisée dans un workspace accessible à l'utilisateur
        return $recipe
            ->plannedMeals()
            ->whereHas('workspace', function (Builder $query) use ($user): void {
                $query->whereHas('users', function (Builder $userQuery) use ($user): void {
                    $userQuery->where('users.id', $user->id);
                });
            })
            ->exists();
    }

    /**
     * Determine whether the user can create models.
     */
    public function create(?User $user): bool
    {
        return $user !== null;
    }

    /**
     * Determine whether the user can update the model.
     */
    public function update(User $user, Recipe $recipe): Response
    {
        return $user->id === $recipe->user_id
            ? Response::allow()
            : Response::deny(RecipeUpdateAuthorizationException::message());
    }

    /**
     * Determine whether the user can delete the model.
     */
    public function delete(User $user, Recipe $recipe): Response
    {
        return $user->id === $recipe->user_id
            ? Response::allow()
            : Response::deny(RecipeDeleteAuthorizationException::message());
    }

    /**
     * Determine whether the user can restore the model.
     */
    public function restore(User $user, Recipe $recipe): bool
    {
        return $user->id === $recipe->user_id;
    }

    /**
     * Determine whether the user can permanently delete the model.
     */
    public function forceDelete(User $user, Recipe $recipe): bool
    {
        return $user->id === $recipe->user_id;
    }
}
