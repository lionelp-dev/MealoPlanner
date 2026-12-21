<?php

use App\Http\Controllers\DemoController;
use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RequestJournal;
use App\Http\Middleware\SetGlobalPermissionContext;
use App\Http\Middleware\SetLocale;
use App\Http\Middleware\SetWorkspaceContext;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Routing\Middleware\SubstituteBindings;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php', commands: __DIR__.'/../routes/console.php', health: '/up')
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->prepend(RequestJournal::class);

        $middleware->prependToPriorityList(SubstituteBindings::class, SetWorkspaceContext::class);

        $middleware->alias([
            'workspace.context' => SetWorkspaceContext::class,
            'global.permissions' => SetGlobalPermissionContext::class,
        ]);

        $middleware->encryptCookies(except: ['appearance', 'sidebar_state', DemoController::SESSION_COOKIE]);

        $middleware->web(
            append: [
                SetLocale::class,
                HandleAppearance::class,
                HandleInertiaRequests::class,
                AddLinkHeadersForPreloadedAssets::class,
            ],
        );

        $middleware->trustProxies(at: '*');
    })
    ->withExceptions(function (Exceptions $exceptions) {
        if (method_exists($exceptions, 'getStatusCode')) {
            $status = $exceptions->getStatusCode();

            if ($status === 500) {
                return redirect()->back()->with('error', 'Une erreur est survenue')->withInput();
            }
        }
    })
    ->create();
