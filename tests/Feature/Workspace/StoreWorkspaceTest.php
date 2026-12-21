<?php

namespace Tests\Feature\Workspace;

use App\Messages\Workspace\WorkspaceCreatedMessage;
use App\Models\Workspace;

use function Pest\Laravel\assertDatabaseHas;

describe('CreateWorkspace', function () {
    test('rejects a workspace without a name', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(route('workspaces.store'), [
            'is_personal' => true,
        ]);
        $response->assertStatus(302);
        $response->assertSessionHasErrors(['name']);
    });

    test('rejects a workspace name longer than 255 characters', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(route('workspaces.store'), [
            'name' => str_repeat('a', 256),
            'is_personal' => true,
        ]);
        $response->assertStatus(302);
        $response->assertSessionHasErrors(['name']);
    });

    test('requires the personal workspace flag', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(route('workspaces.store'), [
            'name' => 'Valid Name',
        ]);
        $response->assertStatus(302);
        $response->assertSessionHasErrors(['is_personal']);
    });

    test('user can create a new workspace', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(
            route('workspaces.store'),
            $this->storeSharedWorkspaceRequestData->transform(),
        );

        assertDatabaseHas('workspaces', $this->storeSharedWorkspaceRequestData->transform());

        $workspace = Workspace::query()->where($this->storeSharedWorkspaceRequestData->transform())->firstOrFail();

        expect($workspace->hasUser($this->user))->toBeTrue();
        setPermissionsTeamId($workspace->id);
        expect($this->user->hasRole('owner'))->toBeTrue();
        expect($this->user->hasPermissionTo('workspace.manage'))->toBeTrue();

        $response->assertStatus(302);
        $response->assertSessionHas('success', WorkspaceCreatedMessage::message());
    });

    test('user can view their workspaces', function () {
        /** @var \Tests\TestCase $this */
        $this->actingAs($this->user)->get(route('workspaces.index'))->assertOk();
    });
});
