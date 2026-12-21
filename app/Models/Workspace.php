<?php

namespace App\Models;

use App\Policies\WorkspacePolicy;
use App\Services\WorkspacePermissionContext;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Attributes\UsePolicy;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * @property int $id
 * @property int $owner_id
 * @property string $name
 * @property bool $is_default
 * @property bool $is_personal
 * @property CarbonImmutable $created_at
 * @property CarbonImmutable $updated_at
 */
#[UsePolicy(WorkspacePolicy::class)]
class Workspace extends Model
{
    protected $fillable = ['name', 'owner_id', 'is_personal', 'is_default'];

    protected $casts = [
        'is_personal' => 'boolean',
        'is_default' => 'boolean',
        'created_at' => 'immutable_datetime',
        'updated_at' => 'immutable_datetime',
    ];

    /**
     * @return BelongsTo<User,$this>
     */
    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    /**
     * @return BelongsToMany<User, $this, WorkspaceUser>
     */
    public function users(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'workspace_users')
            ->using(WorkspaceUser::class)
            ->withTimestamps()
            ->withPivot(['joined_at']);
    }

    /**
     * @return HasMany<PlannedMeal,$this>
     */
    public function plannedMeals(): HasMany
    {
        return $this->hasMany(PlannedMeal::class);
    }

    /**
     * @return HasMany<WorkspaceInvitation,$this>
     */
    public function invitations(): HasMany
    {
        return $this->hasMany(WorkspaceInvitation::class);
    }

    public static function createPersonalWorkspace(User $user): self
    {
        return self::create([
            'name' => 'Mon espace',
            'owner_id' => $user->id,
            'is_personal' => true,
            'is_default' => true,
        ]);
    }

    protected static function booted(): void
    {
        static::created(function (Workspace $workspace) {
            // Add owner to workspace first (membership tracking)
            $workspace->users()->attach($workspace->owner_id, [
                'joined_at' => now(),
            ]);

            // Then assign owner permissions
            $owner = $workspace->owner;
            if ($owner instanceof User) {
                $workspace->giveOwnerPermissions($owner);
            }
        });
    }

    private ?User $permissionReader = null;

    private ?bool $readerIsMember = null;

    /** @template T
     * @param  callable():T  $read
     * @return T
     */
    public function readPermissions(User $user, callable $read): mixed
    {
        return WorkspacePermissionContext::run($user, $this->id, function () use ($user, $read) {
            $this->unsetRelation('users');
            $this->readerIsMember = null;
            $this->permissionReader = $user;
            try {
                return $read();
            } finally {
                $this->permissionReader = null;
                $this->readerIsMember = null;
            }
        });
    }

    public function permits(User $user, string $permission): bool
    {
        if ($this->permissionReader === $user && getPermissionsTeamId() === $this->id) {
            return ($this->readerIsMember ??= $this->hasUser($user)) && $user->hasPermissionTo($permission);
        }

        return $this->hasUser($user) &&
            WorkspacePermissionContext::run($user, $this->id, fn () => $user->hasPermissionTo($permission));
    }

    public function giveOwnerPermissions(User $user): void
    {
        WorkspacePermissionContext::run($user, $this->id, function () use ($user) {
            $user->removeRole(['owner', 'editor', 'viewer']);
            $user->assignRole('owner');
        });
    }

    public function giveEditorPermissions(User $user): void
    {
        WorkspacePermissionContext::run($user, $this->id, function () use ($user) {
            $user->removeRole(['owner', 'editor', 'viewer']);
            $user->assignRole('editor');
        });
    }

    public function giveViewerPermissions(User $user): void
    {
        WorkspacePermissionContext::run($user, $this->id, function () use ($user) {
            $user->removeRole(['owner', 'editor', 'viewer']);
            $user->assignRole('viewer');
        });
    }

    public function removeUserPermissions(User $user): void
    {
        WorkspacePermissionContext::run($user, $this->id, function () use ($user) {
            $user->removeRole(['owner', 'editor', 'viewer']);
        });
    }

    public function removeMember(User $user): void
    {
        $this->plannedMeals()
            ->where(
                fn (Builder $query) => $query
                    ->where('user_id', $user->id)
                    ->orWhereHas('recipe', fn (Builder $recipeQuery) => $recipeQuery->where('user_id', $user->id)),
            )
            ->eachById(fn (PlannedMeal $plannedMeal) => $plannedMeal->delete());
        $this->removeUserPermissions($user);
        $this->users()->detach($user->id);
        $this->unsetRelation('users');
    }

    public function removeAllNonOwnerMembers(): void
    {
        foreach ($this->users()->where('user_id', '!=', $this->owner_id)->get() as $user) {
            $this->removeMember($user);
        }
    }

    public function hasUser(User $user): bool
    {
        if ($this->permissionReader && $this->relationLoaded('users')) {
            return $this->users->contains($user);
        }

        return $this->users()->where('user_id', $user->id)->exists();
    }

    public function getUserRole(User $user): ?string
    {
        return WorkspacePermissionContext::run($user, $this->id, fn () => self::loadedRole($user));
    }

    public static function loadedRole(User $user): ?string
    {
        $role = $user->getRoleNames()->first();

        return is_string($role) ? $role : null;
    }

    public function userHasRole(User $user, string $role): bool
    {
        return $this->getUserRole($user) === $role;
    }
}
