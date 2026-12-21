<?php

namespace App\Actions\PlannedMeal;

use App\Data\Requests\PlannedMeal\PlannedMealCopyRequestData;
use App\Exceptions\PlannedMeal\PlannedMealStoreAuthorizationException;
use App\Models\PlannedMeal;
use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class PlannedMealCopyAction
{
    public function execute(
        User $user,
        Workspace $workspace,
        PlannedMealCopyRequestData $plannedMealCopyRequestData,
    ): void {
        DB::transaction(function () use ($user, $workspace, $plannedMealCopyRequestData) {
            Gate::forUser($user)->authorize('copy', [PlannedMeal::class, $workspace]);
            $plannedMeals = $workspace
                ->plannedMeals()
                ->whereKey($plannedMealCopyRequestData->planned_meals)
                ->whereHas(
                    'recipe',
                    fn (Builder $query) => $query->whereIn(
                        'user_id',
                        $workspace->users()->select('users.id')->getQuery(),
                    ),
                )
                ->lockForUpdate()
                ->get();

            if (
                $plannedMeals->isEmpty() ||
                $plannedMeals->count() !== count($plannedMealCopyRequestData->planned_meals)
            ) {
                throw new PlannedMealStoreAuthorizationException;
            }
            foreach ($plannedMeals as $plannedMeal) {
                $key = [
                    'user_id' => $user->id,
                    'recipe_id' => $plannedMeal->recipe_id,
                    'meal_time_id' => $plannedMeal->meal_time_id,
                ];
                $existing = $workspace
                    ->plannedMeals()
                    ->where($key)
                    ->whereDate('planned_date', $plannedMealCopyRequestData->planned_date)
                    ->lockForUpdate()
                    ->first();
                if ($existing) {
                    Gate::forUser($user)->authorize('updateServingSize', $existing);
                    $existing->serving_size += $plannedMeal->serving_size;
                    $existing->save();
                } else {
                    $workspace
                        ->plannedMeals()
                        ->create([
                            ...$key,
                            'planned_date' => $plannedMealCopyRequestData->planned_date,
                            'serving_size' => $plannedMeal->serving_size,
                        ]);
                }
            }
        });
    }
}
