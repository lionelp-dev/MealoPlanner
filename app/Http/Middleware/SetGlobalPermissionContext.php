<?php

namespace App\Http\Middleware;

use App\Models\User;
use App\Services\WorkspacePermissionContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SetGlobalPermissionContext
{
    /**
     * Handle an incoming request.
     *
     * Sets the permissions team ID to null to ensure global permission checks
     * (used for admin routes that should not be scoped to workspaces).
     *
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        abort_unless($user instanceof User, 403);

        return WorkspacePermissionContext::run($user, null, fn () => $next($request));
    }
}
