<?php

namespace Tests\Feature\Recipe;

use App\Actions\Recipes\RecipesGenerationJobState;
use App\Data\Requests\Recipe\RecipesGenerationRequestData;
use App\Jobs\RecipesGenerationJob;
use App\Messages\Recipe\RecipesGenerationFailedMessage;
use App\Models\User;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Testing\AssertableInertia as Assert;
use RuntimeException;

test('queues discovery in SQLite and exposes its status only to the requester', function () {
    config(['queue.default' => 'database']);
    $this->setUpOtherUserContext();

    $response = $this->actingAs($this->user)
        ->post(route('recipes.generate'), ['prompt' => 'Une soupe de légumes'])
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->component('recipe/index')
                ->where('discovery_job.status', 'queued')
                ->where('discovery_job.id', fn (string $id) => Str::isUuid($id)),
        );

    $id = $response->viewData('page')['props']['discovery_job']['id'];
    $this->assertDatabaseHas('jobs', ['queue' => RecipesGenerationJob::QUEUE, 'attempts' => 0]);

    $status = route('recipes.generation.status', $id);
    $this->getJson($status)->assertExactJson(['status' => 'queued']);
    $this->actingAs($this->otherUser)->getJson($status)->assertNotFound();
});

test('discovery reports processing and completed results through the status route', function () {
    $state = app(RecipesGenerationJobState::class);
    $userId = $this->user->id;
    $id = $state->queue($userId);
    $status = route('recipes.generation.status', $id);
    $this->actingAs($this->user);

    $state->markProcessing($id, $userId);
    $this->getJson($status)->assertExactJson(['status' => 'processing']);

    $pool = ['recipes' => [$this->recipeStoreRequestData->transform()]];
    $state->complete($id, $userId, $pool);
    $this->getJson($status)->assertExactJson(['status' => 'completed', 'pool' => $pool]);
    $this->getJson(route('recipes.generation.status', (string) Str::uuid()))->assertNotFound();
});

test('the discovery job records a failure if its requester was deleted', function () {
    $requester = User::factory()->create();
    $userId = $requester->id;
    $state = app(RecipesGenerationJobState::class);
    $id = $state->queue($userId);
    $requester->delete();

    expect(fn () => RecipesGenerationJob::dispatchSync($id, $userId, new RecipesGenerationRequestData))->toThrow(
        RuntimeException::class,
        'The user for the recipe generation job no longer exists.',
    );

    expect($state->forUser($id, $userId))
        ->toHaveKeys(['status', 'error'])
        ->not->toHaveKey('pool');
    expect($state->forUser($id, $userId)['status'])->toBe('failed');
});

test('saving a generated recipe persists its relations and image', function () {
    $root = sys_get_temp_dir().'/mealo-recipe-images-'.Str::uuid();
    config(['filesystems.disks.recipe_images' => ['driver' => 'local', 'root' => $root, 'throw' => true]]);
    $payload = $this->recipeStoreRequestData->transform();
    $image = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jf5sAAAAASUVORK5CYII=';

    try {
        $response = $this->actingAs($this->user)
            ->post(route('recipes.generated.store'), [
                ...$payload,
                'image_data_url' => 'data:image/png;base64,'.$image,
            ])
            ->assertStatus(303);

        $recipe = $this->user->recipes()->where('name', $payload['name'])->sole();
        $response->assertRedirect(route('recipes.index', ['recipe' => $recipe->id]));
        expect($recipe->ingredients()->count())->toBe(count($payload['ingredients']));
        expect($recipe->steps()->count())->toBe(count($payload['steps']));
        expect(Storage::disk('recipe_images')->get($recipe->image_path))->toBe(base64_decode($image, true));
    } finally {
        File::deleteDirectory($root);
    }
});

test('saving a generated recipe rolls back when its image is rejected', function (string $image) {
    $payload = $this->recipeStoreRequestData->transform();
    $this->actingAs($this->user)
        ->from(route('recipes.create'))
        ->post(route('recipes.generated.store'), [...$payload, 'image_data_url' => $image])
        ->assertRedirect(route('recipes.create'))
        ->assertSessionHas('error', RecipesGenerationFailedMessage::message());

    $this->assertDatabaseMissing('recipes', ['user_id' => $this->user->id, 'name' => $payload['name']]);
})->with([
    'malformed data URL' => ['not-a-data-url'],
    'invalid base64' => ['data:image/png;base64,%%%%'],
    'oversized image' => [fn () => 'data:image/png;base64,'.base64_encode(str_repeat('x', 5 * 1024 * 1024 + 1))],
]);
