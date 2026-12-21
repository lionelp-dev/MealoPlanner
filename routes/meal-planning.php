<?php

use App\Http\Controllers\PlannedMealController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'workspace.context'])->group(function () {
    Route::resource('meal-planning', PlannedMealController::class)
        ->parameters(['meal-planning' => 'planned_meal'])
        ->only(['index', 'store', 'update']);
    Route::post('meal-planning/copy', [PlannedMealController::class, 'copy'])->name('meal-planning.copy');
    Route::delete('meal-planning', [PlannedMealController::class, 'destroy'])->name('meal-planning.destroy');
    Route::post('meal-planning/generate', [PlannedMealController::class, 'generatePlan'])->name(
        'meal-planning.generate',
    );
});
