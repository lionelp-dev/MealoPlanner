<?php

namespace Tests\Unit;

use App\Http\Controllers\Concerns\HasCurrentWorkspace;
use App\Models\Workspace;
use Symfony\Component\HttpKernel\Exception\HttpException;

final class WorkspaceTestController
{
    use HasCurrentWorkspace {
        currentWorkspace as public;
    }
}

test('returns the exact workspace attached to the request', function () {
    $workspace = new Workspace;
    request()->attributes->set('activeWorkspace', $workspace);

    expect((new WorkspaceTestController)->currentWorkspace())->toBe($workspace);
});

test('forbids access when the workspace is missing', function () {
    try {
        (new WorkspaceTestController)->currentWorkspace();
        $this->fail('Expected access to be forbidden.');
    } catch (HttpException $exception) {
        expect($exception->getStatusCode())->toBe(403);
    }
});

test('forbids access when the workspace is invalid', function () {
    request()->attributes->set('activeWorkspace', 'invalid');

    try {
        (new WorkspaceTestController)->currentWorkspace();
        $this->fail('Expected access to be forbidden.');
    } catch (HttpException $exception) {
        expect($exception->getStatusCode())->toBe(403);
    }
});
