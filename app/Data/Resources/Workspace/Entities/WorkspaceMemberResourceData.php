<?php

namespace App\Data\Resources\Workspace\Entities;

use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceUser;
use Carbon\Carbon;
use RuntimeException;
use Spatie\LaravelData\Data;
use Spatie\TypeScriptTransformer\Attributes\TypeScript;

#[TypeScript]
class WorkspaceMemberResourceData extends Data
{
    public function __construct(
        public int $id,
        public string $name,
        public string $email,
        public ?string $role,
        public Carbon $joined_at,
        public WorkspaceMemberPermissionsData $can,
    ) {}

    public static function fromModel(User $member, Workspace $workspace, User $user): self
    {
        $pivot = $member->getRelation('pivot');
        if (! ($pivot instanceof WorkspaceUser)) {
            throw new RuntimeException('Workspace member pivot is not loaded.');
        }

        return new self(
            id: $member->id,
            name: $member->name,
            email: $member->email,
            role: Workspace::loadedRole($member),
            joined_at: $pivot->joined_at,
            can: WorkspaceMemberPermissionsData::fromModel($member, $workspace, $user),
        );
    }
}
