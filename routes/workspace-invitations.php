<?php

use App\Http\Controllers\WorkspaceInvitationController;
use Illuminate\Support\Facades\Route;

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('workspace-invitations', [WorkspaceInvitationController::class, 'index'])->name(
        'workspace-invitations.index',
    );
    Route::post('workspaces/{workspace_id}/invitations', [WorkspaceInvitationController::class, 'store'])->name(
        'workspace-invitations.store',
    );
    Route::delete('workspace-invitations/{invitation:id}', [WorkspaceInvitationController::class, 'destroy'])->name(
        'workspace-invitations.destroy',
    );

    Route::post('workspace-invitations/{token}/accept', [WorkspaceInvitationController::class, 'accept'])->name(
        'workspace-invitations.accept',
    );
    Route::post('workspace-invitations/{token}/decline', [WorkspaceInvitationController::class, 'decline'])->name(
        'workspace-invitations.decline',
    );
});

Route::get('workspace-invitations/{token}/accept', [WorkspaceInvitationController::class, 'acceptFromEmail'])
    ->middleware(['auth', 'verified'])
    ->name('workspace-invitations.acceptFromEmail');
