<?php

use App\Actions\Recipes\RecipeUploadImageAction;
use App\Exceptions\Recipe\RecipeUpdateAuthorizationException;
use App\Messages\Recipe\RecipeCreatedMessage;
use App\Messages\Recipe\RecipeDeletedMessage;
use App\Messages\Recipe\RecipeUpdatedMessage;
use App\Models\Recipe;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpRecipeUpdateRequestDataContext();
    $this->setUpOtherUserRecipeContext();
    $this->setUpRecipeImageContext();
});

test('user can upload image to their recipe', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)
        ->put(route('recipes.update', $this->recipe), [
            ...$this->recipeUpdateRequestData->except('image')->transform(),
            'image' => $this->recipeImage,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', RecipeUpdatedMessage::message());

    $this->recipe->refresh();

    expect($this->recipe->image_path)->not->toBeNull();
    Storage::disk('recipe_images')->assertExists($this->recipe->image_path ?? '');
});

test('user can view their recipe image', function () {
    /** @var \Tests\TestCase $this */
    app(RecipeUploadImageAction::class)($this->recipe, $this->recipeImage);

    $this->actingAs($this->user)
        ->get(route('recipes.image', $this->recipe))
        ->assertStatus(200)
        ->assertHeader('Content-Type', 'image/jpeg');
});

test('user cannot upload image to other users recipe', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)
        ->put(route('recipes.update', $this->otherUserRecipe), [
            ...$this->recipeUpdateRequestData->except('image')->transform(),
            'image' => $this->recipeImage,
        ])
        ->assertRedirect()
        ->assertSessionHas('error', RecipeUpdateAuthorizationException::message());

    expect($this->otherUserRecipe->refresh()->image_path)->toBeNull();
    expect(Storage::disk('recipe_images')->allFiles())->toBeEmpty();
});

test('user cannot view other users recipe image', function () {
    /** @var \Tests\TestCase $this */
    app(RecipeUploadImageAction::class)($this->otherUserRecipe, $this->recipeImage);

    $this->actingAs($this->user)->get(route('recipes.image', $this->otherUserRecipe))->assertStatus(403);
});

test('guest cannot upload recipe image', function () {
    /** @var \Tests\TestCase $this */
    $this->put(route('recipes.update', $this->recipe), [
        ...$this->recipeUpdateRequestData->transform(),
        'image' => $this->recipeImage,
    ])->assertRedirect(route('login'));
});

test('guest cannot view recipe image', function () {
    /** @var \Tests\TestCase $this */
    app(RecipeUploadImageAction::class)($this->recipe, $this->recipeImage);

    $this->get(route('recipes.image', $this->recipe))->assertRedirect(route('login'));
});

test('upload image validates file type', function () {
    /** @var \Tests\TestCase $this */
    $textFile = UploadedFile::fake()->create('document.txt', 1024, 'text/plain');

    $this->actingAs($this->user)
        ->putJson(route('recipes.update', $this->recipe), [
            ...$this->recipeUpdateRequestData->transform(),
            'image' => $textFile,
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['image']);
});

test('upload image validates file size', function () {
    /** @var \Tests\TestCase $this */
    $largeImage = UploadedFile::fake()->image('large.jpg', 2000, 2000)->size(6144); // 6MB

    $this->actingAs($this->user)
        ->putJson(route('recipes.update', $this->recipe), [
            ...$this->recipeUpdateRequestData->transform(),
            'image' => $largeImage,
        ])
        ->assertStatus(422)
        ->assertJsonValidationErrors(['image']);
});

test('recipe creation with image uploads and stores image', function () {
    /** @var \Tests\TestCase $this */
    $response = $this->actingAs($this->user)
        ->post(route('recipes.store'), [
            ...$this->recipeStoreRequestData->except('image')->transform(),
            'image' => $this->recipeImage,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', RecipeCreatedMessage::message());

    /** @var string $redirectUrl */
    $redirectUrl = $response->headers->get('Location');

    /** @var string $query */
    $query = parse_url($redirectUrl, PHP_URL_QUERY);
    parse_str($query, $queryParameters);

    $recipeId = $queryParameters['recipe'] ?? null;
    expect($recipeId)->not->toBeNull();

    /** @var Recipe $recipe */
    $recipe = Recipe::query()->where('id', $recipeId)->first();

    expect($recipe)->not->toBeNull();
    expect($recipe->image_path)->not->toBeNull();

    Storage::disk('recipe_images')->assertExists($recipe->image_path ?? '');
});

test('recipe update with image uploads and stores image', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)
        ->put(route('recipes.update', $this->recipe), [
            ...$this->recipeUpdateRequestData->except('image')->transform(),
            'image' => $this->recipeImage,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', RecipeUpdatedMessage::message());

    $this->recipe->refresh();

    expect($this->recipe->image_path)->not->toBeNull();
    Storage::disk('recipe_images')->assertExists($this->recipe->image_path ?? '');
});

test('recipe update without image preserves existing image', function () {
    /** @var \Tests\TestCase $this */
    $imagePath = app(RecipeUploadImageAction::class)($this->recipe, $this->recipeImage);

    $this->actingAs($this->user)
        ->put(route('recipes.update', $this->recipe), [
            ...$this->recipeUpdateRequestData->except('image')->transform(),
            'name' => 'Updated vegetable soup',
        ])
        ->assertRedirect()
        ->assertSessionHas('success', RecipeUpdatedMessage::message());

    $this->recipe->refresh();

    expect($this->recipe->name)->toBe('Updated vegetable soup');
    expect($this->recipe->image_path)->toBe($imagePath);
    Storage::disk('recipe_images')->assertExists($imagePath);
});

test('recipe update can remove existing image', function () {
    /** @var \Tests\TestCase $this */
    $imagePath = app(RecipeUploadImageAction::class)($this->recipe, $this->recipeImage);

    $this->actingAs($this->user)
        ->put(route('recipes.update', $this->recipe), [
            ...$this->recipeUpdateRequestData->except('image')->transform(),
            'remove_image' => true,
        ])
        ->assertRedirect()
        ->assertSessionHas('success', RecipeUpdatedMessage::message());

    $this->recipe->refresh();

    expect($this->recipe->image_path)->toBeNull();
    Storage::disk('recipe_images')->assertMissing($imagePath);
});

test('viewing recipe image returns 404 when no image exists', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)->get(route('recipes.image', $this->otherRecipe))->assertStatus(404);
});

test('deleting recipe removes associated image', function () {
    /** @var \Tests\TestCase $this */
    $imagePath = app(RecipeUploadImageAction::class)($this->recipe, $this->recipeImage);

    Storage::disk('recipe_images')->assertExists($imagePath);

    $this->actingAs($this->user)
        ->delete(route('recipes.destroy'), [
            'ids' => [$this->recipe->id],
        ])
        ->assertRedirect()
        ->assertSessionHas('success', RecipeDeletedMessage::message());

    Storage::disk('recipe_images')->assertMissing($imagePath);
});
