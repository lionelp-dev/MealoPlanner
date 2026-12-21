<?php

use App\Http\Controllers\ShoppingListController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified', 'workspace.context'])->group(function () {
    Route::get('shopping-lists', [ShoppingListController::class, 'index'])->name('shopping-lists.index');
    Route::put('shopping-lists', [ShoppingListController::class, 'update'])->name('shopping-lists.update');
});
