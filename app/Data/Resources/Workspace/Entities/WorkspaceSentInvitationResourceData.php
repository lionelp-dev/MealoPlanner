<?php

namespace App\Data\Resources\Workspace\Entities;

use App\Models\User;
use App\Models\WorkspaceInvitation;
use Carbon\CarbonImmutable;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\LiteralTypeScriptType;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class WorkspaceSentInvitationResourceData extends Data
{
    /**
     * @param  array<string, string|null>  $invited_by
     */
    public function __construct(
        public int $id,
        public int $workspace_id,
        public ?string $workspace_name,
        public ?int $workspace_users_count,
        public string $email,
        public string $role,

        public CarbonImmutable $expires_at,
        #[LiteralTypeScriptType('{ name: string }')] public array $invited_by,
        public WorkspaceSentInvitationPermissionsData $can,
    ) {}

    public static function fromModel(WorkspaceInvitation $workspaceInvitation, User $user): self
    {
        return new self(
            id: $workspaceInvitation->id,
            workspace_id: $workspaceInvitation->workspace_id,
            workspace_name: $workspaceInvitation->workspace?->name,
            workspace_users_count: $workspaceInvitation->workspace?->users?->count(),
            email: $workspaceInvitation->email,
            role: $workspaceInvitation->role,

            expires_at: $workspaceInvitation->expires_at,
            invited_by: [
                'name' => $workspaceInvitation->invitedBy?->name,
            ],
            can: WorkspaceSentInvitationPermissionsData::fromModel($workspaceInvitation, $user),
        );
    }
}
