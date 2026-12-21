<?php

namespace Tests\Feature\ShoppingList;

use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->withSession(['current_workspace_id' => $this->sharedWorkspace->id]);
});

test('owner can update the shopping list', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)
        ->get(route('shopping-lists.index'))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page->where('can.create_workspace', true)->where('can.update_shopping_list', true),
        );
});

test('editor can update the shopping list', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->editorUser)
        ->get(route('shopping-lists.index'))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page->where('can.create_workspace', true)->where('can.update_shopping_list', true),
        );
});

test('viewer cannot update the shopping list', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->viewerUser)
        ->get(route('shopping-lists.index'))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page->where('can.create_workspace', true)->where('can.update_shopping_list', false),
        );
});
