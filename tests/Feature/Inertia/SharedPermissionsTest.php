<?php

namespace Tests\Feature\Inertia;

use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->withSession(['current_workspace_id' => $this->sharedWorkspace->id]);
});

test('planning hides internal roles and permissions from the workspace owner', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->user)
        ->get(route('meal-planning.index'))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->where('can.create_workspace', true)
                ->missing('auth.user.roles')
                ->missing('auth.user.permissions'),
        );
});

test('planning hides internal roles and permissions from the workspace editor', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->editorUser)
        ->get(route('meal-planning.index'))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->where('can.create_workspace', true)
                ->missing('auth.user.roles')
                ->missing('auth.user.permissions'),
        );
});

test('planning hides internal roles and permissions from the workspace viewer', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->viewerUser)
        ->get(route('meal-planning.index'))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->where('can.create_workspace', true)
                ->missing('auth.user.roles')
                ->missing('auth.user.permissions'),
        );
});
