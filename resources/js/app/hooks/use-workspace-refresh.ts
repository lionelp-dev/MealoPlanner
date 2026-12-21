import { workspaceCreationStore } from '@/app/features/workspaces/stores/workspace-creation-modal-store';
import { workspaceEditStore } from '@/app/features/workspaces/stores/workspace-edit-modal-store';
import { workspaceInvitationModalStore } from '@/app/features/workspaces/stores/workspace-invitation-modal-store';
import { WorkspaceData } from '@/types';
import { router } from '@inertiajs/react';
import { useEffect } from 'react';

export function useWorkspaceRefresh(id: number, data: WorkspaceData) {
  useEffect(() => {
    const refresh = () => router.reload();
    window.addEventListener('focus', refresh);
    return () => {
      window.removeEventListener('focus', refresh);
      workspaceEditStore.getState().closeWorkspaceEditModal();
      workspaceInvitationModalStore.getState().closeWorkspaceInvitationModal();
      workspaceCreationStore.getState().closeWorkspaceCreationModal();
    };
  }, [id]);
  useEffect(() => {
    if (id !== data.current_workspace.id) router.reload();
    const edit = workspaceEditStore.getState();
    const members = workspaceInvitationModalStore.getState();
    if (
      edit.selected_workspace_id &&
      !data.workspaces.find((w) => w.id === edit.selected_workspace_id)?.can
        .update
    )
      edit.closeWorkspaceEditModal();
    if (
      members.selected_workspace_id &&
      !data.workspaces.some((w) => w.id === members.selected_workspace_id)
    )
      members.closeWorkspaceInvitationModal();
  }, [id, data]);
}
