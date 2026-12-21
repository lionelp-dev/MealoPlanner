<?php

namespace Tests\Feature\WorkspaceInvitation;

use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationNotFoundException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationRespondAuthorizationException;
use App\Messages\WorkspaceInvitation\InvitationAcceptedMessage;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\assertModelExists;
use function Pest\Laravel\assertModelMissing;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceInvitationContext();
});

test('a guest returns to the invitation link after login', function () {
    /** @var \Tests\TestCase $this */
    $url = route('workspace-invitations.acceptFromEmail', $this->sharedWorkspaceInvitation->token);

    $this->get($url)->assertRedirect(route('login'))->assertSessionHas('url.intended', $url);
});

test('opening the email link asks for confirmation without joining the workspace', function () {
    /** @var \Tests\TestCase $this */
    $url = route('workspace-invitations.acceptFromEmail', $this->sharedWorkspaceInvitation->token);

    $this->actingAs($this->inviteeUser)
        ->get($url)
        ->assertRedirect(route('workspace-invitations.index', ['confirm' => $this->sharedWorkspaceInvitation->id]));

    expect($this->sharedWorkspace->hasUser($this->inviteeUser))->toBeFalse();
});

test('the verified recipient receives the token and response permissions', function () {
    /** @var \Tests\TestCase $this */
    $this->actingAs($this->inviteeUser)
        ->get(route('workspace-invitations.index'))
        ->assertOk()
        ->assertInertia(
            fn (Assert $page) => $page
                ->where('can.create_workspace', true)
                ->where('workspace_data.workspaces_invitations.0.token', $this->sharedWorkspaceInvitation->token)
                ->where('workspace_data.workspaces_invitations.0.can.accept', true)
                ->where('workspace_data.workspaces_invitations.0.can.decline', true),
        );
});

test('explicit acceptance adds the recipient and consumes the invitation', function () {
    /** @var \Tests\TestCase $this */
    $url = route('workspace-invitations.acceptFromEmail', $this->sharedWorkspaceInvitation->token);

    $this->actingAs($this->inviteeUser)
        ->post($url)
        ->assertRedirect()
        ->assertSessionHas('success', InvitationAcceptedMessage::message());

    expect($this->sharedWorkspace->hasUser($this->inviteeUser))->toBeTrue();
    assertModelMissing($this->sharedWorkspaceInvitation);
});

test('a consumed invitation cannot be accepted again', function () {
    /** @var \Tests\TestCase $this */
    $url = route('workspace-invitations.acceptFromEmail', $this->sharedWorkspaceInvitation->token);
    $this->actingAs($this->inviteeUser)
        ->post($url)
        ->assertRedirect()
        ->assertSessionHas('success', InvitationAcceptedMessage::message());

    $this->post($url)->assertRedirect()->assertSessionHas('error', WorkspaceInvitationNotFoundException::message());

    expect($this->sharedWorkspace->hasUser($this->inviteeUser))->toBeTrue();
});

test('an unverified recipient must verify their email before seeing the token', function () {
    /** @var \Tests\TestCase $this */
    $this->inviteeUser->forceFill(['email_verified_at' => null])->save();
    $url = route('workspace-invitations.acceptFromEmail', $this->sharedWorkspaceInvitation->token);

    $this->actingAs($this->inviteeUser)
        ->get($url)
        ->assertRedirect(route('verification.notice'))
        ->assertSessionHas('url.intended', $url);

    $this->get(route('workspaces.index'))->assertOk()->assertDontSee($this->sharedWorkspaceInvitation->token);
});

test('an unverified recipient cannot accept an invitation', function () {
    /** @var \Tests\TestCase $this */
    $this->inviteeUser->forceFill(['email_verified_at' => null])->save();
    $url = route('workspace-invitations.acceptFromEmail', $this->sharedWorkspaceInvitation->token);

    $this->actingAs($this->inviteeUser)
        ->post($url)
        ->assertRedirect()
        ->assertSessionHas('error', WorkspaceInvitationRespondAuthorizationException::message());

    expect($this->sharedWorkspace->hasUser($this->inviteeUser))->toBeFalse();
    assertModelExists($this->sharedWorkspaceInvitation);
});
