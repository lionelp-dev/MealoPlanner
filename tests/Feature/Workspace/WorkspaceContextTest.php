<?php

namespace Tests\Feature\Workspace;

use App\Exceptions\Workspace\WorkspaceOwnerRemoveAuthorizationException;
use App\Exceptions\Workspace\WorkspaceViewAuthorizationException;
use App\Services\WorkspacePermissionContext;
use Inertia\Testing\AssertableInertia as Assert;

test('denies planning access to a member without workspace view permission', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $user = $this->viewerUser;
    $workspace = $this->sharedWorkspace;
    WorkspacePermissionContext::run($user, $workspace->id, fn () => $user->removeRole('viewer'));

    $this->actingAs($user)
        ->withSession(['current_workspace_id' => $workspace->id])
        ->getJson(route('meal-planning.index'))
        ->assertForbidden();
});

test('rejects a stale planning form after the active workspace changes', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->setUpUserPlannedMealStoreRequestDataContext();
    $personalWorkspace = $this->user->defaultWorkspace();
    $this->assertNotNull($personalWorkspace);

    $this->actingAs($this->user)
        ->withSession(['current_workspace_id' => $this->sharedWorkspace->id])
        ->withHeader('X-Workspace-Id', (string) $personalWorkspace->id)
        ->post(route('meal-planning.store'), $this->userPlannedMealStoreRequestData->transform())
        ->assertRedirect()
        ->assertSessionHas('error', WorkspaceViewAuthorizationException::message());
    expect($this->sharedWorkspace->plannedMeals()->count())->toBe(0);
});

test('restores viewer permissions after switching to a personal workspace and back', function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $user = $this->viewerUser;
    $personalWorkspace = $user->defaultWorkspace();
    $this->assertNotNull($personalWorkspace);
    $this->actingAs($user);

    $this->post(route('workspaces.switch', $this->sharedWorkspace))->assertSessionHas('success');
    $this->get(route('meal-planning.index'))->assertInertia(
        fn (Assert $page) => $page
            ->where('active_workspace_id', $this->sharedWorkspace->id)
            ->where('can.create_planned_meal', false)
            ->where('workspace_data.current_workspace.can.leave', true),
    );

    $this->post(route('workspaces.switch', $personalWorkspace))->assertSessionHas('success');
    $this->get(route('meal-planning.index'))->assertInertia(
        fn (Assert $page) => $page
            ->where('active_workspace_id', $personalWorkspace->id)
            ->where('can.create_planned_meal', true)
            ->where('workspace_data.current_workspace.can.leave', false),
    );

    $this->post(route('workspaces.switch', $this->sharedWorkspace))->assertSessionHas('success');
    $this->get(route('meal-planning.index'))->assertInertia(
        fn (Assert $page) => $page
            ->where('active_workspace_id', $this->sharedWorkspace->id)
            ->where('can.create_planned_meal', false)
            ->where('workspace_data.current_workspace.can.leave', true),
    );
});

test('leaving the active shared workspace restores personal workspace permissions', function () {
    $this->setUpSharedWorkspaceContext();
    $workspace = $this->sharedWorkspace;
    $member = $this->viewerUser;
    $personalWorkspace = $member->defaultWorkspace();

    $this->actingAs($member)
        ->withSession(['current_workspace_id' => $workspace->id])
        ->post(route('workspaces.leave', $workspace))
        ->assertRedirect()
        ->assertSessionHas('success')
        ->assertSessionHas('current_workspace_id', $personalWorkspace->id);

    expect($workspace->hasUser($member))->toBeFalse();
    $this->get(route('meal-planning.index'))->assertInertia(
        fn (Assert $page) => $page
            ->where('active_workspace_id', $personalWorkspace->id)
            ->where('can.create_planned_meal', true),
    );
});

test('the owner cannot leave a shared workspace', function () {
    $this->setUpSharedWorkspaceContext();
    $workspace = $this->sharedWorkspace;

    $this->actingAs($this->user)
        ->withSession(['current_workspace_id' => $workspace->id])
        ->post(route('workspaces.leave', $workspace))
        ->assertSessionHas('error', WorkspaceOwnerRemoveAuthorizationException::message())
        ->assertSessionHas('current_workspace_id', $workspace->id);

    expect($workspace->hasUser($this->user))->toBeTrue();
});
