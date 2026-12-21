<?php

namespace App\Actions\ShoppingList;

use App\Data\Requests\ShoppingList\ShoppingListUpdateRequestData;
use App\Exceptions\ShoppingList\ShoppingListUpdateAuthorizationException;
use App\Models\ShoppingListPlannedMealIngredient;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ShoppingListUpdateCheckedItemsAction
{
    public function execute(
        User $user,
        Workspace $workspace,
        ShoppingListUpdateRequestData $shoppingListUpdateRequestData,
    ): void {
        $authorizedShoppingListIds = [];

        DB::transaction(function () use (
            $user,
            $workspace,
            $shoppingListUpdateRequestData,
            &$authorizedShoppingListIds,
        ): void {
            foreach ($shoppingListUpdateRequestData->shopping_list_planned_meal_ingredients as $plannedMealIngredient) {
                $shoppingListPlannedMealIngredient =
                    ShoppingListPlannedMealIngredient::query()
                        ->with('shoppingList.workspace')
                        ->where('shopping_list_id', $plannedMealIngredient->shopping_list_id)
                        ->where('planned_meal_id', $plannedMealIngredient->planned_meal_id)
                        ->where('ingredient_id', $plannedMealIngredient->ingredient_id)
                        ->whereHas(
                            'plannedMeal',
                            fn (Builder $plannedMealQuery) => $plannedMealQuery->where('workspace_id', $workspace->id),
                        )
                        ->lockForUpdate()
                        ->first() ?? throw new ShoppingListUpdateAuthorizationException;

                $shoppingList = $shoppingListPlannedMealIngredient->shoppingList;

                if (! $shoppingList || $shoppingList->workspace_id !== $workspace->id) {
                    throw new ShoppingListUpdateAuthorizationException;
                }

                if (! in_array($shoppingList->id, $authorizedShoppingListIds, true)) {
                    Gate::forUser($user)->authorize('update', $shoppingList);
                    $authorizedShoppingListIds[] = $shoppingList->id;
                }

                $shoppingListPlannedMealIngredient->is_checked = $plannedMealIngredient->is_checked;
                $shoppingListPlannedMealIngredient->save();
            }
        });
    }
}
