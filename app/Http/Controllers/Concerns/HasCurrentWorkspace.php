<?php

namespace App\Http\Controllers\Concerns;

use App\Models\Workspace;

trait HasCurrentWorkspace
{
    protected function currentWorkspace(): Workspace
    {
        $workspace = request()->attributes->get('activeWorkspace');
        abort_unless($workspace instanceof Workspace, 403);

        return $workspace;
    }
}
