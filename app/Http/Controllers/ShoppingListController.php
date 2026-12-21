<?php

namespace App\Http\Controllers;

use App\Actions\ShoppingList\ShoppingListUpdateCheckedItemsAction;
use App\Data\Requests\ShoppingList\ShoppingListIndexRequestData;
use App\Data\Requests\ShoppingList\ShoppingListUpdateRequestData;
use App\Data\Resources\ShoppingList\ShoppingListPermissionsData;
use App\Data\Resources\ShoppingList\ShoppingListResourceData;
use App\Data\Resources\Workspace\Entities\WorkspaceResourceData;
use App\Http\Controllers\Concerns\HasAuthenticatedUser;
use App\Http\Controllers\Concerns\HasCurrentWorkspace;
use App\Messages\ShoppingList\ShoppingListIngredientUpdatedMessage;
use App\Models\ShoppingList;
use Carbon\Carbon;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ShoppingListController extends Controller
{
    use HasAuthenticatedUser;
    use HasCurrentWorkspace;

    /**
     * Display the shopping list for a specific week
     */
    public function index(ShoppingListIndexRequestData $shoppingListIndexRequestData): Response
    {
        $user = $this->authenticatedUser();
        $weekStart = $shoppingListIndexRequestData->week
            ? Carbon::parse($shoppingListIndexRequestData->week)->startOfWeek()
            : Carbon::now()->startOfWeek();

        $workspace = $this->currentWorkspace();

        $shoppingList = ShoppingList::query()
            ->where('workspace_id', $workspace->id)
            ->whereDate('week_start', $weekStart)
            ->with('plannedMealIngredients')
            ->first();

        return Inertia::render('shopping-lists/index', [
            'weekStart' => $weekStart->toDateString(),
            'active_workspace_id' => $workspace->id,
            'workspace_data' => fn () => WorkspaceResourceData::forPage($user, $workspace),
            'shopping_list_data' => $shoppingList ? ShoppingListResourceData::from($shoppingList) : [],
            'can' => ShoppingListPermissionsData::fromModel($workspace, $user),
        ]);
    }

    public function update(
        ShoppingListUpdateRequestData $shoppingListUpdateRequestData,
        ShoppingListUpdateCheckedItemsAction $shoppingListUpdateCheckedItemsAction,
    ): RedirectResponse {
        try {
            $workspace = $this->currentWorkspace();

            $shoppingListUpdateCheckedItemsAction->execute(
                $this->authenticatedUser(),
                $workspace,
                $shoppingListUpdateRequestData,
            );

            return back()->with('success', ShoppingListIngredientUpdatedMessage::message());
        } catch (AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
