<?php

namespace Tests\Feature\WorkspaceInvitation;

use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceInvitationContext();
    $this->withSession(['current_workspace_id' => $this->sharedWorkspace->id]);
});

test('owner sees sent invitations without their tokens', function () {
    /** @var \Tests\TestCase $this */
    $response = $this->actingAs($this->user)->get(route('workspaces.index'));

    $response->assertOk()->assertDontSee($this->sharedWorkspaceInvitation->token);
    $response->assertInertia(
        fn (Assert $page) => $page
            ->where('can.create_workspace', true)
            ->has('workspace_data.workspaces_invitations', 0)
            ->has('workspace_data.current_workspace.pending_invitations', 1)
            ->where('workspace_data.current_workspace.can.invite', true),
    );
});

test('owner can manage other members but not the owner', function () {
    /** @var \Tests\TestCase $this */
    $response = $this->actingAs($this->user)->get(route('workspaces.index'))->assertOk();

    /** @var list<array{id: int, can: array{manage: bool}}> $workspaceMembers */
    $workspaceMembers = $response->inertiaProps('workspace_data.current_workspace.members');
    $members = collect($workspaceMembers)->keyBy('id')->all();

    expect($members[$this->user->id]['can'])->toBe(['manage' => false]);
    expect($members[$this->editorUser->id]['can'])->toBe(['manage' => true]);
    expect($members[$this->viewerUser->id]['can'])->toBe(['manage' => true]);
});

test('editor cannot see sent invitations or their tokens', function () {
    /** @var \Tests\TestCase $this */
    $response = $this->actingAs($this->editorUser)->get(route('workspaces.index'));

    $response->assertOk()->assertDontSee($this->sharedWorkspaceInvitation->token);
    $response->assertInertia(
        fn (Assert $page) => $page
            ->where('can.create_workspace', true)
            ->has('workspace_data.workspaces_invitations', 0)
            ->has('workspace_data.current_workspace.pending_invitations', 0)
            ->where('workspace_data.current_workspace.can.invite', false),
    );
});

test('editor cannot manage workspace members', function () {
    /** @var \Tests\TestCase $this */
    $response = $this->actingAs($this->editorUser)->get(route('workspaces.index'))->assertOk();

    /** @var list<array{id: int, can: array{manage: bool}}> $workspaceMembers */
    $workspaceMembers = $response->inertiaProps('workspace_data.current_workspace.members');
    $members = collect($workspaceMembers)->keyBy('id')->all();

    expect($members[$this->user->id]['can'])->toBe(['manage' => false]);
    expect($members[$this->editorUser->id]['can'])->toBe(['manage' => false]);
    expect($members[$this->viewerUser->id]['can'])->toBe(['manage' => false]);
});

test('viewer cannot see sent invitations or their tokens', function () {
    /** @var \Tests\TestCase $this */
    $response = $this->actingAs($this->viewerUser)->get(route('workspaces.index'));

    $response->assertOk()->assertDontSee($this->sharedWorkspaceInvitation->token);
    $response->assertInertia(
        fn (Assert $page) => $page
            ->where('can.create_workspace', true)
            ->has('workspace_data.workspaces_invitations', 0)
            ->has('workspace_data.current_workspace.pending_invitations', 0)
            ->where('workspace_data.current_workspace.can.invite', false),
    );
});

test('viewer cannot manage workspace members', function () {
    /** @var \Tests\TestCase $this */
    $response = $this->actingAs($this->viewerUser)->get(route('workspaces.index'))->assertOk();

    /** @var list<array{id: int, can: array{manage: bool}}> $workspaceMembers */
    $workspaceMembers = $response->inertiaProps('workspace_data.current_workspace.members');
    $members = collect($workspaceMembers)->keyBy('id')->all();

    expect($members[$this->user->id]['can'])->toBe(['manage' => false]);
    expect($members[$this->editorUser->id]['can'])->toBe(['manage' => false]);
    expect($members[$this->viewerUser->id]['can'])->toBe(['manage' => false]);
});
