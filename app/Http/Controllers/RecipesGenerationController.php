<?php

namespace App\Http\Controllers;

use App\Actions\Recipes\RecipeImageAIGenerationAction;
use App\Actions\Recipes\RecipePrefillAction;
use App\Actions\Recipes\RecipesGenerationJobState;
use App\Actions\Recipes\RecipeStoreAction;
use App\Data\Requests\Recipe\RecipeAIGeneratedStoreRequestData;
use App\Data\Requests\Recipe\RecipeImageAIGenerationRequestData;
use App\Data\Requests\Recipe\RecipePrefillRequestData;
use App\Data\Requests\Recipe\RecipesGenerationRequestData;
use App\Http\Controllers\Concerns\HasAuthenticatedUser;
use App\Jobs\RecipesGenerationJob;
use App\Messages\Recipe\RecipeImageGeneratedMessage;
use App\Messages\Recipe\RecipeImageGenerationFailedMessage;
use App\Messages\Recipe\RecipePrefilledMessage;
use App\Messages\Recipe\RecipesGenerationFailedMessage;
use App\Models\Recipe;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class RecipesGenerationController extends Controller
{
    use HasAuthenticatedUser;

    public function generateRecipes(
        RecipesGenerationRequestData $recipesGenerationRequestData,
        RecipesGenerationJobState $recipesGenerationJobState,
    ): Response|RedirectResponse {
        try {
            Gate::authorize('create', Recipe::class);

            $user = $this->authenticatedUser();
            $recipesGenerationId = $recipesGenerationJobState->queue($user->id);

            RecipesGenerationJob::dispatch($recipesGenerationId, $user->id, $recipesGenerationRequestData)->onQueue(
                RecipesGenerationJob::QUEUE,
            );

            return Inertia::render('recipe/index', [
                'discovery_job' => [
                    'id' => $recipesGenerationId,
                    'status' => 'queued',
                ],
            ]);
        } catch (\Exception $exception) {
            return back()->with('error', RecipesGenerationFailedMessage::message());
        }
    }

    public function getGenerationStatus(
        string $recipesGenerationId,
        RecipesGenerationJobState $recipesGenerationJobState,
    ): JsonResponse {
        Gate::authorize('create', Recipe::class);

        $recipesGenerationState = $recipesGenerationJobState->forUser(
            $recipesGenerationId,
            $this->authenticatedUser()->id,
        );

        abort_unless($recipesGenerationState !== null, 404);

        return response()->json($recipesGenerationState);
    }

    public function saveGeneratedRecipe(
        RecipeAIGeneratedStoreRequestData $recipeAIGeneratedStoreRequestData,
        RecipeStoreAction $recipeStoreAction,
    ): Response|RedirectResponse {
        try {
            Gate::authorize('create', Recipe::class);

            $recipe = $recipeStoreAction->execute($this->authenticatedUser(), $recipeAIGeneratedStoreRequestData);

            return to_route('recipes.index', ['recipe' => $recipe->id], 303);
        } catch (\Exception $exception) {
            return back()->with('error', RecipesGenerationFailedMessage::message());
        }
    }

    public function generateRecipePreview(
        RecipePrefillRequestData $recipePrefillRequestData,
        RecipePrefillAction $recipePrefillAction,
    ): Response|RedirectResponse {
        try {
            Gate::authorize('create', Recipe::class);

            $recipe = $recipePrefillAction->execute($recipePrefillRequestData->prompt);

            session()->flash('success', RecipePrefilledMessage::message());

            return Inertia::render('recipe/create', [
                'generated_recipe' => $recipe,
            ]);
        } catch (\Exception) {
            return back()->with('error', RecipesGenerationFailedMessage::message());
        }
    }

    public function generateRecipeImage(
        RecipeImageAIGenerationRequestData $recipeImageAIGenerationRequestData,
        RecipeImageAIGenerationAction $recipeImageAIGenerationAction,
        Request $request,
    ): Response|RedirectResponse {
        try {
            Gate::authorize('create', Recipe::class);

            $prompt =
                $recipeImageAIGenerationRequestData->name.
                'with'.
                json_encode($recipeImageAIGenerationRequestData->ingredients);
            $base64Image = $recipeImageAIGenerationAction->execute($prompt);

            session()->flash('success', RecipeImageGeneratedMessage::message());

            $component = in_array(
                $request->header('X-Inertia-Partial-Component'),
                ['recipe/create', 'recipe/edit'],
                true,
            )
                ? $request->header('X-Inertia-Partial-Component')
                : 'recipe/create';

            return Inertia::render($component, [
                'generated_image_data_url' => $base64Image,
            ]);
        } catch (\Exception) {
            return back()->with('error', RecipeImageGenerationFailedMessage::message());
        }
    }
}
