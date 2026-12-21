<?php

namespace Tests\Feature\WorkspaceInvitation;

use App\Exceptions\Workspace\WorkspaceInviteAuthorizationException;
use App\Exceptions\Workspace\WorkspaceMemberAlreadyExistsException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationAlreadyExistsException;
use App\Messages\WorkspaceInvitation\InvitationSentMessage;

use function Pest\Laravel\assertDatabaseHas;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->setUpStoreOtherSharedWorkspaceInvitationRequestData();
    $this->setUpSharedWorkspaceInvitationContext();
});

describe('StoreWorkspaceInvitation', function () {
    test('non-owner user cannot send invitation', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->editorUser)->post(
            route('workspace-invitations.store', $this->sharedWorkspace),
            [
                ...$this->storeOtherSharedWorkspaceInvitationRequestData->transform(),
                'invited_by' => $this->editorUser->id,
            ],
        );

        $response->assertSessionHas('error', WorkspaceInviteAuthorizationException::message());
    });

    test('requires an invitation email', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(
            route('workspace-invitations.store', $this->sharedWorkspace),
            $this->storeOtherSharedWorkspaceInvitationRequestData->except('email')->transform(),
        );
        $response->assertStatus(302);
        $response->assertSessionHasErrors(['email']);
    });

    test('rejects a malformed invitation email', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(route('workspace-invitations.store', $this->sharedWorkspace), [
            ...$this->storeOtherSharedWorkspaceInvitationRequestData->except('email')->transform(),
            'email' => 'invalid-email',
        ]);

        $response->assertStatus(302);
        $response->assertSessionHasErrors(['email']);
    });

    test('rejects an unknown invitation role', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(route('workspace-invitations.store', $this->sharedWorkspace), [
            ...$this->storeOtherSharedWorkspaceInvitationRequestData->except('role')->transform(),
            'role' => 'invalid-role',
        ]);
        $response->assertStatus(302);
        $response->assertSessionHasErrors(['role']);
    });

    test('cannot invite a new owner', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(route('workspace-invitations.store', $this->sharedWorkspace), [
            ...$this->storeOtherSharedWorkspaceInvitationRequestData->except('role')->transform(),
            'role' => 'owner',
        ]);
        $response->assertStatus(302);
        $response->assertSessionHasErrors(['role']);
    });

    test('cannot send duplicate invitation', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(
            route('workspace-invitations.store', $this->sharedWorkspace),
            $this->storeSharedWorkspaceInvitationRequestData->transform(),
        );

        $response->assertRedirect();
        $response->assertSessionHas([
            'error' => WorkspaceInvitationAlreadyExistsException::message(),
        ]);
    });

    test('cannot invite existing member', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(route('workspace-invitations.store', $this->sharedWorkspace), [
            ...$this->storeSharedWorkspaceInvitationRequestData->transform(),
            'email' => $this->editorUser->email,
        ]);

        $response->assertRedirect();
        $response->assertSessionHas([
            'error' => WorkspaceMemberAlreadyExistsException::message(),
        ]);
    });

    test('workspace owner can send invitation', function () {
        /** @var \Tests\TestCase $this */
        $response = $this->actingAs($this->user)->post(
            route('workspace-invitations.store', $this->sharedWorkspace),
            $this->storeOtherSharedWorkspaceInvitationRequestData->transform(),
        );

        assertDatabaseHas('workspace_invitations', $this->storeOtherSharedWorkspaceInvitationRequestData->transform());

        $response->assertStatus(302);
        $response->assertSessionHas('success', InvitationSentMessage::message());
    });

    test('can send invitation after previous one expired', function () {
        /** @var \Tests\TestCase $this */
        $this->sharedWorkspaceInvitation->expires_at = now()->toImmutable()->subHour();
        $this->sharedWorkspaceInvitation->save();

        $response = $this->actingAs($this->user)->post(
            route('workspace-invitations.store', $this->sharedWorkspace),
            $this->storeSharedWorkspaceInvitationRequestData->transform(),
        );

        $response->assertStatus(302);
        $response->assertSessionHas('success', InvitationSentMessage::message());
    });
});
