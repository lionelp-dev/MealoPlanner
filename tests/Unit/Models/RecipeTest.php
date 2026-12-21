<?php

namespace Tests\Unit\Models;

use App\Models\Recipe;
use Illuminate\Support\Str;

function makeImageRecipe(): Recipe
{
    $recipe = new Recipe(['image_path' => 'private/photo.jpg']);
    $recipe->id = (string) Str::uuid();
    $recipe->updated_at = now()->subDay();

    return $recipe;
}

describe('Recipe', function () {
    test('returns null for a missing image path', function () {
        expect((new Recipe)->getImageUrl())->toBeNull();
    });

    test('returns null for a null path', function () {
        $recipe = new Recipe(['image_path' => null]);
        expect($recipe->getImageUrl())->toBeNull();
    });

    test('returns null for an empty path', function () {
        $recipe = new Recipe(['image_path' => '']);
        expect($recipe->getImageUrl())->toBeNull();
    });

    test('returns null for a zero string path', function () {
        $recipe = new Recipe(['image_path' => '0']);
        expect($recipe->getImageUrl())->toBeNull();
    });

    test('uses the UUID and timestamp without exposing the storage path or changing attributes', function () {
        $recipe = makeImageRecipe();
        $attributes = $recipe->getAttributes();
        $url = $recipe->getImageUrl();

        expect($url)->toBe(route('recipes.image', ['recipe' => $recipe->id]).'?v='.$recipe->updated_at->timestamp);
        expect($url)->toContain($recipe->id);
        expect($url)->not->toContain($recipe->image_path);
        expect($recipe->getAttributes())->toBe($attributes);
    });

    test('distinguishes recipes sharing an image and timestamp', function () {
        $recipe = makeImageRecipe();
        $other = clone $recipe;
        $other->id = (string) Str::uuid();

        expect($recipe->getImageUrl())->not->toBe($other->getImageUrl());
    });

    test('changes the version only when the update timestamp changes', function () {
        $recipe = makeImageRecipe();
        $url = $recipe->getImageUrl();
        $recipe->image_path = 'private/other.jpg';
        expect($recipe->getImageUrl())->toBe($url);

        $recipe->updated_at = $recipe->updated_at->addSecond();
        expect($recipe->getImageUrl())->not->toBe($url);
    });

    test('uses the current Unix timestamp for a missing or null update date', function () {
        $recipe = new Recipe(['image_path' => 'private/photo.jpg']);
        $recipe->id = (string) Str::uuid();
        $before = time();
        $missing = $recipe->getImageUrl();
        $recipe->updated_at = null;
        $nullDate = $recipe->getImageUrl();
        $after = time();

        foreach ([$missing, $nullDate] as $url) {
            parse_str((string) parse_url($url, PHP_URL_QUERY), $query);
            expect((int) $query['v'])->toBeGreaterThanOrEqual($before);
            expect((int) $query['v'])->toBeLessThanOrEqual($after);
        }
    });
});
