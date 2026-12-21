<?php

use App\Http\Controllers\RecipeController;
use App\Http\Controllers\RecipesGenerationController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::resource('recipes', RecipeController::class)->except(['destroy', 'show']);
    Route::delete('recipes', [RecipeController::class, 'destroy'])->name('recipes.destroy');
    Route::get('recipes/{recipe}/image', [RecipeController::class, 'image'])->name('recipes.image');

    Route::post('recipes/generate', [RecipesGenerationController::class, 'generateRecipes'])->name('recipes.generate');
    Route::post('recipes/generate-image', [RecipesGenerationController::class, 'generateRecipeImage'])->name(
        'recipes.generate-image',
    );
    Route::post('recipes/generate-preview', [RecipesGenerationController::class, 'generateRecipePreview'])->name(
        'recipes.generate-preview',
    );
    Route::post('recipes/generated', [RecipesGenerationController::class, 'saveGeneratedRecipe'])->name(
        'recipes.generated.store',
    );
    Route::get('recipes/generations/{recipesGenerationId}/status', [
        RecipesGenerationController::class,
        'getGenerationStatus',
    ])
        ->whereUuid('recipesGenerationId')
        ->name('recipes.generation.status');
});
