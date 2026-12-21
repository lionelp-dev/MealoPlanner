<?php

namespace App\Observers;

use App\Actions\ShoppingList\ShoppingListSyncAction;
use App\Models\PlannedMeal;
use Carbon\Carbon;

class PlannedMealObserver
{
    public function __construct(private ShoppingListSyncAction $shoppingListSyncAction) {}

    /**
     * Handle the PlannedMeal "created" event.
     */
    public function created(PlannedMeal $plannedMeal): void
    {
        ($this->shoppingListSyncAction)($plannedMeal);
    }

    /**
     * Handle the PlannedMeal "updated" event.
     */
    public function updated(PlannedMeal $plannedMeal): void
    {
        if ($plannedMeal->wasChanged('planned_date')) {
            /** @var Carbon $original */
            $original = $plannedMeal->getOriginal('planned_date');
            $previous = $original->copy()->startOfWeek();
            if (! $previous->equalTo($plannedMeal->planned_date->copy()->startOfWeek())) {
                ($this->shoppingListSyncAction)($plannedMeal, $previous);
            }
        }
        ($this->shoppingListSyncAction)($plannedMeal);
    }

    /**
     * Handle the PlannedMeal "deleted" event.
     */
    public function deleted(PlannedMeal $plannedMeal): void
    {
        ($this->shoppingListSyncAction)($plannedMeal);
    }
}
