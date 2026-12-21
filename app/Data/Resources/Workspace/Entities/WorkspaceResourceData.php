<?php

namespace App\Data\Resources\Workspace\Entities;

use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceInvitation;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\LiteralTypeScriptType;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class WorkspaceResourceData extends Data
{
    public function __construct(
        public int $id,
        public int $owner_id,
        public string $name,
        public bool $is_default,
        public bool $is_personal,
        public int $users_count,
        public CarbonImmutable $created_at,
        public CarbonImmutable $updated_at,

        /** @var Collection<int, WorkspaceMemberResourceData> */
        #[LiteralTypeScriptType('Array<WorkspaceMemberResourceData>')] public Collection $members,

        /** @var Collection<int, WorkspaceSentInvitationResourceData> */
        #[LiteralTypeScriptType('Array<WorkspaceSentInvitationResourceData>')] public Collection $pending_invitations,
        public WorkspacePermissionsData $can,
    ) {}

    public static function fromModel(Workspace $workspace, User $user): self
    {
        return $workspace->readPermissions($user, function () use ($workspace, $user) {
            $workspace->load('users.roles');
            $workspacePermissionsData = WorkspacePermissionsData::fromModel($workspace, $user);

            /** @var Collection<int,WorkspaceSentInvitationResourceData> $sent */
            $sent = collect();
            if ($workspacePermissionsData->invite) {
                $sent = $workspace
                    ->invitations()
                    ->where('expires_at', '>', now())
                    ->with('invitedBy:id,name')
                    ->get()
                    ->map(
                        fn (WorkspaceInvitation $workspaceInvitation) => WorkspaceSentInvitationResourceData::fromModel(
                            $workspaceInvitation->setRelation('workspace', $workspace),
                            $user,
                        ),
                    );
            }

            return new self(
                id: $workspace->id,
                owner_id: $workspace->owner_id,
                name: $workspace->name,
                is_default: $workspace->is_default,
                is_personal: $workspace->is_personal,
                users_count: $workspace->users->count(),
                created_at: $workspace->created_at,
                updated_at: $workspace->updated_at,
                members: $workspace->users->map(
                    fn (User $member) => WorkspaceMemberResourceData::fromModel($member, $workspace, $user),
                ),
                pending_invitations: $sent,
                can: $workspacePermissionsData,
            );
        });
    }

    /** @return array<string,mixed> */
    public static function forPage(User $user, Workspace $currentWorkspace): array
    {
        $workspaces = $user->workspaces()->get()->map(fn (Workspace $workspace) => self::fromModel($workspace, $user));

        return [
            'current_workspace' => $workspaces->firstWhere('id', $currentWorkspace->id),
            'workspaces' => $workspaces,
            'workspaces_invitations' => $user
                ->receivedWorkspaceInvitations()
                ->with(['workspace.users:id', 'invitedBy:id,name'])
                ->get()
                ->filter(fn (WorkspaceInvitation $workspaceInvitation) => $user->can('view', $workspaceInvitation))
                ->values()
                ->map(
                    fn (WorkspaceInvitation $workspaceInvitation) => WorkspaceReceivedInvitationResourceData::fromModel(
                        $workspaceInvitation,
                        $user,
                    ),
                ),
        ];
    }
}
