<?php

namespace Tests\Integration\Actions\WorkspaceInvitation;

use App\Actions\Workspace\WorkspaceInvitationStoreAction;
use App\Data\Requests\Workspace\WorkspaceInvitationStoreRequestData;
use App\Exceptions\Workspace\WorkspaceMemberAlreadyExistsException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationAlreadyExistsException;
use App\Models\WorkspaceInvitation;

use function Pest\Laravel\assertDatabaseHas;

beforeEach(function () {
    /** @var \Tests\TestCase $this */
    $this->setUpSharedWorkspaceContext();
    $this->setUpSharedWorkspaceInvitationContext();
});

describe('WorkspaceInvitationStoreAction', function () {
    test('cannot send duplicate invitation', function () {
        /** @var \Tests\TestCase $this */
        expect(function () {
            app(WorkspaceInvitationStoreAction::class)->execute(
                $this->user,
                $this->sharedWorkspace,
                $this->storeSharedWorkspaceInvitationRequestData,
            );
        })->toThrow(WorkspaceInvitationAlreadyExistsException::class);
    });

    test('cannot invite existing member', function () {
        /** @var \Tests\TestCase $this */
        expect(function () {
            app(WorkspaceInvitationStoreAction::class)->execute(
                $this->user,
                $this->sharedWorkspace,
                WorkspaceInvitationStoreRequestData::from([
                    ...$this->storeSharedWorkspaceInvitationRequestData->transform(),
                    'email' => $this->editorUser->email,
                ]),
            );
        })->toThrow(WorkspaceMemberAlreadyExistsException::class);
    });

    test('can create workspace invitation', function () {
        /** @var \Tests\TestCase $this */
        expect($this->sharedWorkspaceInvitation)->toBeInstanceOf(WorkspaceInvitation::class);
        assertDatabaseHas('workspace_invitations', $this->storeSharedWorkspaceInvitationRequestData->transform());
    });

    test('can create invitation after previous one expired', function () {
        /** @var \Tests\TestCase $this */
        $this->sharedWorkspaceInvitation->expires_at = \Carbon\CarbonImmutable::now()->subHour();
        $this->sharedWorkspaceInvitation->save();
        $this->sharedWorkspaceInvitation->fresh();

        app(WorkspaceInvitationStoreAction::class)->execute(
            $this->user,
            $this->sharedWorkspace,
            WorkspaceInvitationStoreRequestData::from($this->storeSharedWorkspaceInvitationRequestData->transform()),
        );

        $invitations = WorkspaceInvitation::where('email', $this->sharedWorkspaceInvitation->email)->get();
        expect($invitations)->toHaveCount(2);
    });

    test('rejects invitations to a personal workspace', function () {
        /** @var \Tests\TestCase $this */
        $this->setUpPersonalWorkspaceContext();
        $workspaceInvitationStoreRequestData = WorkspaceInvitationStoreRequestData::from([
            ...$this->storeSharedWorkspaceInvitationRequestData->transform(),
            'workspace_id' => $this->personalWorkspace->id,
        ]);
        expect(
            fn () => app(WorkspaceInvitationStoreAction::class)->execute(
                $this->user,
                $this->personalWorkspace,
                $workspaceInvitationStoreRequestData,
            ),
        )->toThrow(\Illuminate\Auth\Access\AuthorizationException::class);
        expect($this->personalWorkspace->invitations()->count())->toBe(0);
    });
});
