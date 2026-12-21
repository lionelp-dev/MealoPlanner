<?php

namespace App\Http\Middleware;

use App\Actions\Workspace\WorkspaceGetCurrentAction;
use App\Exceptions\Workspace\WorkspaceViewAuthorizationException;
use App\Models\User;
use App\Services\WorkspacePermissionContext;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\Response;

class SetWorkspaceContext
{
    public function __construct(private WorkspaceGetCurrentAction $workspaceGetCurrentAction) {}

    /** @param Closure(Request): Response $next */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);
        $workspace = ($this->workspaceGetCurrentAction)($user);
        if (
            ! $request->isMethod('GET') &&
            $request->hasHeader('X-Workspace-Id') &&
            $request->header('X-Workspace-Id') !== (string) $workspace->id
        ) {
            return back()->with('error', WorkspaceViewAuthorizationException::message());
        }
        $request->attributes->set('activeWorkspace', $workspace);

        return WorkspacePermissionContext::run($user, $workspace->id, function () use (
            $user,
            $workspace,
            $next,
            $request,
        ) {
            Gate::forUser($user)->authorize('view', $workspace);

            return $next($request);
        });
    }
}
