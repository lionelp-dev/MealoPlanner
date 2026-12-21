<?php

namespace App\Http\Controllers;

use App\Actions\Workspace\WorkspaceGetCurrentAction;
use App\Actions\Workspace\WorkspaceInvitationAcceptAction;
use App\Actions\Workspace\WorkspaceInvitationDeclineAction;
use App\Actions\Workspace\WorkspaceInvitationDeleteAction;
use App\Actions\Workspace\WorkspaceInvitationStoreAction;
use App\Data\Requests\Workspace\WorkspaceInvitationAcceptRequestData;
use App\Data\Requests\Workspace\WorkspaceInvitationDeclineRequestData;
use App\Data\Requests\Workspace\WorkspaceInvitationDeleteRequestData;
use App\Data\Requests\Workspace\WorkspaceInvitationStoreRequestData;
use App\Data\Resources\Workspace\Entities\WorkspaceResourceData;
use App\Data\Resources\Workspace\WorkspacePagePermissionsData;
use App\Exceptions\Workspace\WorkspaceMemberAlreadyExistsException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationAlreadyExistsException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationExpiredException;
use App\Exceptions\WorkspaceInvitation\WorkspaceInvitationNotFoundException;
use App\Http\Controllers\Concerns\HasAuthenticatedUser;
use App\Messages\WorkspaceInvitation\InvitationAcceptedMessage;
use App\Messages\WorkspaceInvitation\InvitationCancelledMessage;
use App\Messages\WorkspaceInvitation\InvitationDeclinedMessage;
use App\Messages\WorkspaceInvitation\InvitationSentMessage;
use App\Models\Workspace;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\RedirectResponse;
use Inertia\Response;

class WorkspaceInvitationController extends Controller
{
    use HasAuthenticatedUser;

    public function index(WorkspaceGetCurrentAction $workspaceGetCurrentAction): Response|RedirectResponse
    {
        $user = $this->authenticatedUser();
        if (! $user->hasVerifiedEmail()) {
            return redirect()->guest(route('verification.notice'));
        }

        $workspace = $workspaceGetCurrentAction($user);

        return inertia('workspaces/invitations', [
            'active_workspace_id' => $workspace->id,
            'workspace_data' => fn () => WorkspaceResourceData::forPage($user, $workspace),
            'can' => WorkspacePagePermissionsData::fromModel($user),
        ]);
    }

    public function store(
        WorkspaceInvitationStoreRequestData $workspaceInvitationStoreRequestData,
        WorkspaceInvitationStoreAction $workspaceInvitationStoreAction,
    ): RedirectResponse {
        try {
            $workspace = Workspace::where('id', $workspaceInvitationStoreRequestData->workspace_id)->firstOrFail();

            $workspaceInvitationStoreAction->execute(
                $this->authenticatedUser(),
                $workspace,
                $workspaceInvitationStoreRequestData,
            );

            return back()->with('success', InvitationSentMessage::message());
        } catch (WorkspaceMemberAlreadyExistsException|WorkspaceInvitationAlreadyExistsException|AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function accept(
        WorkspaceInvitationAcceptRequestData $workspaceInvitationAcceptRequestData,
        WorkspaceInvitationAcceptAction $workspaceInvitationAcceptAction,
    ): RedirectResponse {
        try {
            $workspaceInvitationAcceptAction->execute(
                $this->authenticatedUser(),
                $workspaceInvitationAcceptRequestData,
            );

            return back()->with('success', InvitationAcceptedMessage::message());
        } catch (WorkspaceInvitationExpiredException|WorkspaceInvitationNotFoundException|AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function acceptFromEmail(string $token): RedirectResponse
    {
        if (! $this->authenticatedUser()->hasVerifiedEmail()) {
            return redirect()->guest(route('verification.notice'));
        }

        $workspaceInvitation = $this->authenticatedUser()
            ->receivedWorkspaceInvitations()
            ->where('token', $token)
            ->first();

        return $workspaceInvitation
            ? redirect()->route('workspace-invitations.index', ['confirm' => $workspaceInvitation->id])
            : redirect()
                ->route('workspace-invitations.index')
                ->with('error', WorkspaceInvitationNotFoundException::message());
    }

    public function decline(
        WorkspaceInvitationDeclineRequestData $workspaceInvitationDeclineRequestData,
        WorkspaceInvitationDeclineAction $workspaceInvitationDeclineAction,
    ): RedirectResponse {
        try {
            $workspaceInvitationDeclineAction->execute(
                $this->authenticatedUser(),
                $workspaceInvitationDeclineRequestData,
            );

            return back()->with('success', InvitationDeclinedMessage::message());
        } catch (WorkspaceInvitationNotFoundException|AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function destroy(
        WorkspaceInvitationDeleteRequestData $workspaceInvitationDeleteRequestData,
        WorkspaceInvitationDeleteAction $workspaceInvitationDeleteAction,
    ): RedirectResponse {
        try {
            $workspaceInvitationDeleteAction->execute(
                $this->authenticatedUser(),
                $workspaceInvitationDeleteRequestData,
            );

            return back()->with(['success' => InvitationCancelledMessage::message()]);
        } catch (WorkspaceInvitationNotFoundException|AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
