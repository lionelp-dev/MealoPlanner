<?php

namespace Tests\Feature\Recipe;

test('recipe prefill rejects a missing prompt even with message content', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)
        ->post(route('recipes.generate-preview'), [
            'message' => ['content' => 'Une soupe de légumes'],
        ])
        ->assertSessionHasErrors('prompt');
});

test('recipe prefill rejects a short prompt even with message content', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)
        ->post(route('recipes.generate-preview'), [
            'prompt' => 'soup',
            'message' => ['content' => 'Une soupe de légumes'],
        ])
        ->assertSessionHasErrors('prompt');
});

test('recipe prefill rejects a prompt longer than 5000 characters even with message content', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)
        ->post(route('recipes.generate-preview'), [
            'prompt' => str_repeat('a', 5001),
            'message' => ['content' => 'Une soupe de légumes'],
        ])
        ->assertSessionHasErrors('prompt');
});
