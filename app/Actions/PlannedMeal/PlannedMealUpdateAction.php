<?php

namespace App\Actions\PlannedMeal;

use App\Data\Requests\PlannedMeal\PlannedMealUpdateRequestData;
use App\Models\PlannedMeal;
use App\Models\User;
use App\Models\Workspace;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class PlannedMealUpdateAction
{
    public function execute(
        User $user,
        Workspace $workspace,
        PlannedMeal $plannedMeal,
        PlannedMealUpdateRequestData $plannedMealUpdateRequestData,
    ): PlannedMeal {
        return DB::transaction(function () use (
            $user,
            $workspace,
            $plannedMeal,
            $plannedMealUpdateRequestData,
        ): PlannedMeal {
            $plannedMeal = PlannedMeal::query()->lockForUpdate()->findOrFail($plannedMeal->id);
            Gate::forUser($user)->authorize('update', [$plannedMeal, $workspace, $plannedMealUpdateRequestData]);
            $portions = $plannedMealUpdateRequestData->serving_size ?? $plannedMeal->serving_size;

            $parsedDate = Carbon::parse($plannedMealUpdateRequestData->planned_date)->format('Y-m-d');

            $duplicatePlannedMeal = PlannedMeal::query()
                ->whereKeyNot($plannedMeal->id)
                ->where('user_id', $plannedMeal->user_id)
                ->where('workspace_id', $plannedMeal->workspace_id)
                ->where('recipe_id', $plannedMeal->recipe_id)
                ->where('meal_time_id', $plannedMealUpdateRequestData->meal_time_id)
                ->whereDate('planned_date', $parsedDate)
                ->lockForUpdate()
                ->first();

            if ($duplicatePlannedMeal) {
                Gate::forUser($user)->authorize('updateServingSize', $duplicatePlannedMeal);
                $duplicatePlannedMeal->serving_size += $portions;
                $duplicatePlannedMeal->save();

                $plannedMeal->delete();

                return $duplicatePlannedMeal->refresh();
            }

            $plannedMeal->update([
                'meal_time_id' => $plannedMealUpdateRequestData->meal_time_id,
                'planned_date' => $parsedDate,
                'serving_size' => $portions,
            ]);

            return $plannedMeal->refresh();
        });
    }
}
