<?php

namespace App\Http\Controllers;

use App\Actions\Workspace\WorkspaceDeleteAction;
use App\Actions\Workspace\WorkspaceGetCurrentAction;
use App\Actions\Workspace\WorkspaceMemberDeleteAction;
use App\Actions\Workspace\WorkspaceMemberRoleUpdateAction;
use App\Actions\Workspace\WorkspaceStoreAction;
use App\Actions\Workspace\WorkspaceUpdateAction;
use App\Data\Requests\Workspace\WorkspaceMemberDeleteRequestData;
use App\Data\Requests\Workspace\WorkspaceMemberRoleUpdateRequestData;
use App\Data\Requests\Workspace\WorkspaceStoreRequestData;
use App\Data\Requests\Workspace\WorkspaceUpdateRequestData;
use App\Data\Resources\Workspace\Entities\WorkspaceResourceData;
use App\Data\Resources\Workspace\WorkspacePagePermissionsData;
use App\Exceptions\Workspace\WorkspaceMemberNotFoundException;
use App\Http\Controllers\Concerns\HasAuthenticatedUser;
use App\Messages\Workspace\MemberRemovedMessage;
use App\Messages\Workspace\MemberRoleUpdatedMessage;
use App\Messages\Workspace\WorkspaceCreatedMessage;
use App\Messages\Workspace\WorkspaceDeletedMessage;
use App\Messages\Workspace\WorkspaceLeftMessage;
use App\Messages\Workspace\WorkspaceSwitchedMessage;
use App\Messages\Workspace\WorkspaceUpdatedMessage;
use App\Models\Workspace;
use App\Services\WorkspacePermissionContext;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class WorkspaceController extends Controller
{
    use HasAuthenticatedUser;

    private function restoreDefaultIfActive(Workspace $workspace): void
    {
        if (session('current_workspace_id') !== $workspace->id) {
            return;
        }

        session()->forget('current_workspace_id');
        $user = $this->authenticatedUser();
        $defaultWorkspace = app(WorkspaceGetCurrentAction::class)($user);
        WorkspacePermissionContext::activate($user, $defaultWorkspace->id);
    }

    public function index(WorkspaceGetCurrentAction $workspaceGetCurrentAction): Response
    {
        $user = $this->authenticatedUser();
        $workspace = $workspaceGetCurrentAction($user);

        return Inertia::render('workspaces/index', [
            'active_workspace_id' => $workspace->id,
            'workspace_data' => fn () => WorkspaceResourceData::forPage($user, $workspace),
            'can' => WorkspacePagePermissionsData::fromModel($user),
        ]);
    }

    public function store(
        WorkspaceStoreRequestData $workspaceStoreRequestData,
        WorkspaceStoreAction $workspaceStoreAction,
    ): RedirectResponse {
        $workspace = $workspaceStoreAction->execute($this->authenticatedUser(), $workspaceStoreRequestData);

        return back()->with([
            'success' => WorkspaceCreatedMessage::message(),
            'new_workspace_id' => $workspace->id,
        ]);
    }

    public function update(
        Workspace $workspace,
        WorkspaceUpdateRequestData $workspaceUpdateRequestData,
        WorkspaceUpdateAction $workspaceUpdateAction,
    ): RedirectResponse {
        try {
            $workspaceUpdateAction->execute($this->authenticatedUser(), $workspace, $workspaceUpdateRequestData);

            return back()->with('success', WorkspaceUpdatedMessage::message());
        } catch (AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function updateMemberRole(
        Workspace $workspace,
        WorkspaceMemberRoleUpdateRequestData $workspaceMemberRoleUpdateRequestData,
        WorkspaceMemberRoleUpdateAction $workspaceMemberRoleUpdateAction,
    ): RedirectResponse {
        try {
            $workspaceMemberRoleUpdateAction->execute(
                $this->authenticatedUser(),
                $workspace,
                $workspaceMemberRoleUpdateRequestData,
            );

            return back()->with(['success' => MemberRoleUpdatedMessage::message()]);
        } catch (WorkspaceMemberNotFoundException|AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function switch(Workspace $workspace): RedirectResponse
    {
        try {
            Gate::authorize('view', $workspace);

            WorkspacePermissionContext::activate($this->authenticatedUser(), $workspace->id);
            session(['current_workspace_id' => $workspace->id]);

            return back()->with('success', WorkspaceSwitchedMessage::message());
        } catch (AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function removeMember(
        Workspace $workspace,
        WorkspaceMemberDeleteRequestData $workspaceMemberDeleteRequestData,
        WorkspaceMemberDeleteAction $workspaceMemberDeleteAction,
    ): RedirectResponse {
        try {
            $workspaceMemberDeleteAction->execute(
                $this->authenticatedUser(),
                $workspace,
                $workspaceMemberDeleteRequestData,
            );
            if ($workspaceMemberDeleteRequestData->user_id === $this->authenticatedUser()->id) {
                $this->restoreDefaultIfActive($workspace);
            }

            return back()->with(['success' => MemberRemovedMessage::message()]);
        } catch (WorkspaceMemberNotFoundException|AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function leave(
        Workspace $workspace,
        WorkspaceMemberDeleteAction $workspaceMemberDeleteAction,
    ): RedirectResponse {
        try {
            $workspaceMemberDeleteAction->execute(
                $this->authenticatedUser(),
                $workspace,
                WorkspaceMemberDeleteRequestData::from([
                    'user_id' => $this->authenticatedUser()->id,
                ]),
            );

            $this->restoreDefaultIfActive($workspace);

            return back()->with('success', WorkspaceLeftMessage::message());
        } catch (WorkspaceMemberNotFoundException|AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }

    public function destroy(Workspace $workspace, WorkspaceDeleteAction $workspaceDeleteAction): RedirectResponse
    {
        try {
            $workspaceDeleteAction->execute($this->authenticatedUser(), $workspace);

            $this->restoreDefaultIfActive($workspace);

            return back()->with('success', WorkspaceDeletedMessage::message());
        } catch (AuthorizationException $e) {
            return back()->with('error', $e->getMessage());
        }
    }
}
