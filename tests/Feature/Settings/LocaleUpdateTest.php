<?php

namespace Tests\Feature\Settings;

use Inertia\Testing\AssertableInertia as Assert;

test('persists and applies a supported language on the next request', function () {
    $this->user->update(['locale' => 'en']);

    $this->actingAs($this->user)
        ->from(route('language.edit'))
        ->put(route('locale.update'), ['locale' => 'fr'])
        ->assertRedirect(route('language.edit'));

    $user = $this->user->fresh();
    expect($user->locale)->toBe('fr');

    app()->setLocale('en');
    $this->actingAs($user)
        ->get(route('language.edit'))
        ->assertInertia(fn (Assert $page) => $page->component('settings/language')->where('auth.user.locale', 'fr'));
    expect(app()->getLocale())->toBe('fr');
});

test('rejects an unsupported language and keeps the existing preference', function () {
    $this->user->update(['locale' => 'fr']);

    $this->actingAs($this->user)
        ->put(route('locale.update'), ['locale' => 'xx'])
        ->assertSessionHasErrors('locale');

    expect($this->user->fresh()->locale)->toBe('fr');
});
