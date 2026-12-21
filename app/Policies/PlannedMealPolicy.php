<?php

namespace App\Policies;

use App\Data\Requests\PlannedMeal\PlannedMealUpdateRequestData;
use App\Exceptions\PlannedMeal\PlannedMealDeleteAuthorizationException;
use App\Exceptions\PlannedMeal\PlannedMealStoreAuthorizationException;
use App\Exceptions\PlannedMeal\PlannedMealUpdateAuthorizationException;
use App\Models\PlannedMeal;
use App\Models\Recipe;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Auth\Access\Response;

class PlannedMealPolicy
{
    public function view(User $user, PlannedMeal $plannedMeal): bool
    {
        return $plannedMeal->workspace && $user->can('view', $plannedMeal->workspace);
    }

    public function create(User $user, Workspace $workspace): bool
    {
        return $workspace->permits($user, 'workspace.planned-meal.store');
    }

    public function store(User $user, Workspace $workspace, Recipe $recipe): Response
    {
        return $recipe->user_id === $user->id && $this->create($user, $workspace)
            ? Response::allow()
            : Response::deny(PlannedMealStoreAuthorizationException::message());
    }

    public function copy(User $user, Workspace $workspace): Response
    {
        return $this->create($user, $workspace)
            ? Response::allow()
            : Response::deny(PlannedMealStoreAuthorizationException::message());
    }

    public function move(User $user, Workspace $workspace): bool
    {
        return $workspace->permits($user, 'workspace.planned-meal.update');
    }

    public function ownsPortions(User $user, PlannedMeal $plannedMeal): bool
    {
        return $plannedMeal->user_id === $user->id && $plannedMeal->recipe?->user_id === $user->id;
    }

    public function updateServingSize(User $user, PlannedMeal $plannedMeal): Response
    {
        return $this->ownsPortions($user, $plannedMeal) &&
            $plannedMeal->workspace &&
            $this->move($user, $plannedMeal->workspace)
            ? Response::allow()
            : Response::deny(PlannedMealUpdateAuthorizationException::message());
    }

    public function update(
        User $user,
        PlannedMeal $plannedMeal,
        Workspace $workspace,
        PlannedMealUpdateRequestData $plannedMealUpdateRequestData,
    ): Response {
        $changesPortions =
            $plannedMealUpdateRequestData->serving_size !== null &&
            $plannedMealUpdateRequestData->serving_size !== $plannedMeal->serving_size;

        if (
            $plannedMeal->workspace_id !== $workspace->id ||
            ! $this->move($user, $workspace) ||
            ($plannedMealUpdateRequestData->recipe_id !== null &&
                $plannedMealUpdateRequestData->recipe_id !== $plannedMeal->recipe_id) ||
            ($changesPortions && ! $this->ownsPortions($user, $plannedMeal))
        ) {
            return Response::deny(PlannedMealUpdateAuthorizationException::message());
        }

        return Response::allow();
    }

    public function delete(User $user, Workspace $workspace): Response
    {
        return $workspace->permits($user, 'workspace.planned-meal.destroy')
            ? Response::allow()
            : Response::deny(PlannedMealDeleteAuthorizationException::message());
    }
}
