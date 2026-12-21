<?php

namespace App\Http\Controllers;

use App\Actions\PlannedMeal\PlannedMealCopyAction;
use App\Actions\PlannedMeal\PlannedMealDestroyAction;
use App\Actions\PlannedMeal\PlannedMealGeneratePlanAction;
use App\Actions\PlannedMeal\PlannedMealStoreAction;
use App\Actions\PlannedMeal\PlannedMealUpdateAction;
use App\Actions\PlannedMeal\PlannedMealWeekQueryAction;
use App\Actions\Recipes\RecipeFiltersAction;
use App\Actions\Recipes\RecipeSearchAction;
use App\Data\Requests\PlannedMeal\PlannedMealCopyRequestData;
use App\Data\Requests\PlannedMeal\PlannedMealDestroyRequestData;
use App\Data\Requests\PlannedMeal\PlannedMealGeneratePlanRequestData;
use App\Data\Requests\PlannedMeal\PlannedMealIndexRequestData;
use App\Data\Requests\PlannedMeal\PlannedMealStoreRequestData;
use App\Data\Requests\PlannedMeal\PlannedMealUpdateRequestData;
use App\Data\Requests\Recipe\RecipeFiltersRequestData;
use App\Data\Requests\Recipe\RecipeSearchRequestData;
use App\Data\Resources\PlannedMeal\PlannedMealPermissionsData;
use App\Data\Resources\PlannedMeal\PlannedMealResourceData;
use App\Data\Resources\Recipe\Entities\TagResourceData;
use App\Data\Resources\Workspace\Entities\WorkspaceResourceData;
use App\Http\Controllers\Concerns\HasAuthenticatedUser;
use App\Http\Controllers\Concerns\HasCurrentWorkspace;
use App\Http\Resources\RecipeCollection;
use App\Messages\PlannedMeal\MealPlanGeneratedMessage;
use App\Messages\PlannedMeal\PlannedMealStoredMessage;
use App\Messages\PlannedMeal\PlannedMealsUnplannedMessage;
use App\Messages\PlannedMeal\PlannedMealUnplannedMessage;
use App\Messages\PlannedMeal\PlannedMealUpdatedMessage;
use App\Models\MealTime;
use App\Models\PlannedMeal;
use App\Models\Recipe;
use App\Models\Tag;
use Carbon\Carbon;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class PlannedMealController extends Controller
{
    use HasAuthenticatedUser;
    use HasCurrentWorkspace;

    public function index(
        PlannedMealIndexRequestData $plannedMealIndexRequestData,
        PlannedMealWeekQueryAction $plannedMealWeekQueryAction,
        RecipeFiltersRequestData $recipeFiltersRequestData,
        RecipeFiltersAction $recipeFiltersAction,
        RecipeSearchRequestData $recipeSearchRequestData,
        RecipeSearchAction $recipeSearchAction,
    ): Response {
        $user = $this->authenticatedUser();
        $workspace = $this->currentWorkspace();

        $plannedMealPermissionsData = PlannedMealPermissionsData::fromModel($workspace, $user);
        $plannedMeals = $plannedMealWeekQueryAction($workspace, $plannedMealIndexRequestData->week);

        $recipeQuery = Recipe::query()
            ->where('user_id', $user->id)
            ->orderBy('created_at', 'desc')
            ->with(['mealTimes', 'ingredients', 'steps', 'tags']);

        $recipeQuery = $recipeFiltersAction($user, $recipeQuery, $recipeFiltersRequestData);
        $recipeQuery = $recipeSearchAction($user, $recipeQuery, $recipeSearchRequestData);

        $weekStart = $plannedMealIndexRequestData->week
            ? Carbon::parse($plannedMealIndexRequestData->week)->startOf('week')
            : Carbon::now()->startOf('week');

        $plannedMealImages = [];
        foreach ($plannedMeals as $plannedMeal) {
            $recipe = $plannedMeal->recipe;
            if ($recipe === null || ! $recipe->image_path) {
                continue;
            }

            $plannedMealImages[$recipe->id] = $recipe->getImageUrl();
        }

        return Inertia::render('meal-planning/index', [
            'weekStart' => $weekStart->toISOString(),
            'mealTimes' => fn () => MealTime::all(),
            'plannedMeals' => $plannedMeals->map(
                fn (PlannedMeal $plannedMeal) => PlannedMealResourceData::fromModel(
                    $plannedMeal,
                    $user,
                    $plannedMealPermissionsData->update_planned_meal,
                ),
            ),
            'plannedMealImages' => $plannedMealImages,
            'recipes' => Inertia::scroll(fn () => new RecipeCollection($recipeQuery->paginate(10))),
            'tags' => fn () => TagResourceData::collect(Tag::query()->where('user_id', $user->id)->get()),
            'active_workspace_id' => $workspace->id,
            'workspace_data' => fn () => WorkspaceResourceData::forPage($user, $workspace),
            'can' => $plannedMealPermissionsData,
        ]);
    }

    public function store(
        PlannedMealStoreRequestData $plannedMealStoreRequestData,
        PlannedMealStoreAction $plannedMealStoreAction,
    ): RedirectResponse {
        try {
            $workspace = $this->currentWorkspace();

            $plannedMealStoreAction->execute($this->authenticatedUser(), $workspace, $plannedMealStoreRequestData);

            return back()->with('success', PlannedMealStoredMessage::message());
        } catch (AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function copy(
        PlannedMealCopyRequestData $plannedMealCopyRequestData,
        PlannedMealCopyAction $plannedMealCopyAction,
    ): RedirectResponse {
        try {
            $plannedMealCopyAction->execute(
                $this->authenticatedUser(),
                $this->currentWorkspace(),
                $plannedMealCopyRequestData,
            );

            return back()->with('success', PlannedMealStoredMessage::message());
        } catch (AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function update(
        PlannedMealUpdateRequestData $plannedMealUpdateRequestData,
        PlannedMeal $plannedMeal,
        PlannedMealUpdateAction $plannedMealUpdateAction,
    ): RedirectResponse {
        try {
            $plannedMealUpdateAction->execute(
                $this->authenticatedUser(),
                $this->currentWorkspace(),
                $plannedMeal,
                $plannedMealUpdateRequestData,
            );

            return back()->with('success', PlannedMealUpdatedMessage::message());
        } catch (AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function destroy(
        PlannedMealDestroyRequestData $plannedMealDestroyRequestData,
        PlannedMealDestroyAction $plannedMealDestroyAction,
    ): RedirectResponse {
        try {
            $workspace = $this->currentWorkspace();

            $deletedCount = $plannedMealDestroyAction->execute(
                $this->authenticatedUser(),
                $workspace,
                $plannedMealDestroyRequestData,
            );

            $successMessage =
                $deletedCount > 1 ? PlannedMealsUnplannedMessage::message() : PlannedMealUnplannedMessage::message();

            return back()->with('success', $successMessage);
        } catch (AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function generatePlan(
        PlannedMealGeneratePlanRequestData $plannedMealGeneratePlanRequestData,
        PlannedMealGeneratePlanAction $plannedMealGeneratePlanAction,
    ): RedirectResponse {
        try {
            $workspace = $this->currentWorkspace();

            $createdCount = $plannedMealGeneratePlanAction->execute(
                $this->authenticatedUser(),
                $workspace,
                $plannedMealGeneratePlanRequestData,
            );

            return back()->with('success', MealPlanGeneratedMessage::forCreatedCount($createdCount));
        } catch (AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
