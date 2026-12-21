<?php

namespace Tests\Integration\Actions\WorkspaceInvitation;

use App\Actions\Workspace\WorkspaceInvitationDeclineAction;
use App\Data\Requests\Workspace\WorkspaceInvitationDeclineRequestData;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationRespondAuthorizationException;
use App\Models\WorkspaceInvitation;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpThirdInviteeUserContext();
    $this->setUpSharedWorkspaceInvitationContext();
});

describe('WorkspaceInvitationDeclineAction', function () {
    test('cannot decline an invitation that is not intended for the user', function () {
        /** @var \Tests\TestCase $this */
        expect(function () {
            app(WorkspaceInvitationDeclineAction::class)->execute(
                $this->thirdInviteeUser,
                WorkspaceInvitationDeclineRequestData::from([
                    'token' => $this->sharedWorkspaceInvitation->token,
                ]),
            );
        })->toThrow(WorkspaceInvitationRespondAuthorizationException::class, 'This invitation is not for you');
        expect($this->sharedWorkspace->fresh()?->hasUser($this->inviteeUser))->toBeFalse();
    });

    test('invited user can decline invitation', function () {
        /** @var \Tests\TestCase $this */
        app(WorkspaceInvitationDeclineAction::class)->execute(
            $this->inviteeUser,
            WorkspaceInvitationDeclineRequestData::from([
                'token' => $this->sharedWorkspaceInvitation->token,
            ]),
        );

        expect($this->sharedWorkspace->fresh()?->hasUser($this->inviteeUser))->toBeFalse();
        expect(WorkspaceInvitation::find($this->sharedWorkspace->id))->toBeNull();
    });
});
