import WorkspaceCreationModal from '../components/workspace-creation-modal';
import { WorkspaceEditModal } from '../components/workspace-edit-modal';
import { WorkspaceInvitationModal } from '../components/workspace-invitation-modal';
import { useWorkspaces } from '../hooks/use-workspaces';
import { useWorkspaceContextValue } from '../inertia.adapter';
import { workspaceCreationStore } from '../stores/workspace-creation-modal-store';
import { workspaceEditStore } from '../stores/workspace-edit-modal-store';
import { workspaceInvitationModalStore } from '../stores/workspace-invitation-modal-store';
import { Typography } from '@/app/components/Typography';
import {
  ConfirmDialog,
  useConfirmDialog,
} from '@/app/components/confirm-dialog';
import { PageContainer } from '@/app/components/page-container';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import AppLayout from '@/app/layouts/app-layout';
import { cn } from '@/app/lib/';
import { capitalize, pluralize } from '@/app/utils/';
import workspacesRoute from '@/routes/workspaces';
import { Head, router } from '@inertiajs/react';
import {
  Edit2Icon,
  MoreHorizontal,
  Plus,
  PlusIcon,
  Trash2,
  UserIcon,
  Users,
  UsersIcon,
} from 'lucide-react';
import { DateTime } from 'luxon';
import { useTranslation } from 'react-i18next';

export function WorkspaceIndexView() {
  const { t, i18n } = useTranslation();

  const { workspace_data, auth, can } = useWorkspaceContextValue();

  const { workspaces } = workspace_data;

  const { openWorkspaceCreationModal } = workspaceCreationStore();

  const { openWorkspaceEditModal } = workspaceEditStore();

  const { openWorkspaceInvitationModal } = workspaceInvitationModalStore();

  const { confirm, dialogProps } = useConfirmDialog();

  const { getRoleLabel } = useWorkspaces();

  return (
    <AppLayout
      headerRightContent={
        can.create_workspace && (
          <button
            className="btn pl-6 btn-secondary"
            onClick={() => openWorkspaceCreationModal()}
          >
            {t('workspace.create.button', 'Créer un espace')}
            <Plus className="h-4 w-4" />
          </button>
        )
      }
    >
      <Head title={t('workspace.pageTitle', 'Mes groupes')} />

      <PageContainer size="default">
        <div className="grid h-full gap-8">
          <span className="flex flex-col">
            <Typography
              as="span"
              variant="heading"
              weight="bold"
              tone="secondary"
            >
              {t('workspace.mySpaces', 'Mes espaces')}
            </Typography>
            <Typography as="span" variant="body-sm" tone="muted">
              {t(
                'workspace.indexSubtitle',
                'Gérez vos espaces personnels et collaboratifs',
              )}
            </Typography>
          </span>
          <div className="grid auto-rows-fr grid-cols-[repeat(auto-fit,minmax(min(354px,100%),1fr))] gap-8">
            {workspaces.map((workspace) => {
              const member = {
                role:
                  workspace.members.find((member) => member.id === auth.user.id)
                    ?.role ?? 'viewer',
              };
              const last_update = DateTime.fromISO(
                workspace.updated_at,
              ).toRelative({ locale: i18n.language });
              return (
                <div
                  className={cn(
                    'card rounded-xl border-t-2 bg-base-100 shadow-sm card-sm hover:scale-101',
                    workspace.is_personal
                      ? 'border-secondary'
                      : 'border-warning',
                  )}
                  key={workspace.id}
                >
                  <div className="card-body flex flex-col gap-3 pb-2.5">
                    <div className="flex justify-between">
                      <Typography
                        as="span"
                        variant="body-sm"
                        tone="secondary"
                        className="card-title pl-1"
                      >
                        {capitalize(workspace.name)}
                      </Typography>
                      {(workspace.can.update ||
                        workspace.can.delete ||
                        workspace.can.leave ||
                        !workspace.is_personal) && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              className="btn btn-circle btn-ghost btn-sm hover:bg-base-200"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="space-y-2"
                          >
                            {workspace.can.update && (
                              <DropdownMenuItem asChild>
                                <button
                                  className="btn btn-wide justify-center px-4 btn-ghost btn-sm hover:outline-none"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openWorkspaceEditModal(workspace.id);
                                  }}
                                >
                                  <Edit2Icon size={14} />
                                  {t('common.actions.edit', 'Modifier')}
                                </button>
                              </DropdownMenuItem>
                            )}
                            {!workspace.is_personal && (
                              <DropdownMenuItem asChild>
                                <button
                                  className="btn btn-wide justify-center px-4 btn-ghost btn-sm hover:outline-none"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openWorkspaceInvitationModal(workspace.id);
                                  }}
                                >
                                  <UsersIcon size={14} />
                                  {t('workspace.members.title', 'Membres')}
                                </button>
                              </DropdownMenuItem>
                            )}
                            {workspace.can.delete && (
                              <DropdownMenuItem
                                className="hover:!bg-none"
                                asChild
                              >
                                <button
                                  className="btn btn-wide justify-center px-4 btn-ghost btn-sm hover:!border-error/20 hover:!bg-error/20 hover:!text-error hover:outline-none"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    confirm({
                                      title: t(
                                        'workspace.delete.title',
                                        'Supprimer le groupe',
                                      ),
                                      message: t(
                                        'workspace.delete.message',
                                        `Êtes-vous sûr de vouloir supprimer définitivement le groupe "${workspace.name}" ? Cette action est irréversible.`,
                                        { name: workspace.name },
                                      ),
                                      submitBtnLabel: t(
                                        'common.buttons.delete',
                                        'Supprimer',
                                      ),
                                      onConfirm: () => {
                                        router.delete(
                                          workspacesRoute.destroy.url({
                                            workspace: {
                                              id: workspace.id,
                                            },
                                          }),
                                        );
                                      },
                                    });
                                  }}
                                >
                                  <Trash2 size={14} />
                                  {t('workspace.delete.button', 'Supprimer')}
                                </button>
                              </DropdownMenuItem>
                            )}
                            {workspace.can.leave && (
                              <DropdownMenuItem asChild>
                                <button
                                  className="text-error"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    confirm({
                                      message: t(
                                        'workspace.leave.message',
                                        `Êtes-vous sûr de vouloir quitter le groupe "${workspace.name}" ?`,
                                        { name: workspace.name },
                                      ),
                                      submitBtnLabel: t(
                                        'workspace.leave.confirmButton',
                                        'Quitter',
                                      ),
                                      onConfirm: () => {
                                        router.post(
                                          workspacesRoute.leave.url({
                                            workspace: { id: workspace.id },
                                          }),
                                        );
                                      },
                                    });
                                  }}
                                >
                                  {t(
                                    'workspace.leave.button',
                                    'Quitter le groupe',
                                  )}
                                </button>
                              </DropdownMenuItem>
                            )}{' '}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                    <div className="flex flex-col gap-2 divide-y divide-base-300/40">
                      <div className="flex flex-col gap-4 pb-3">
                        <div className="flex gap-2">
                          <Typography
                            as="span"
                            variant="body-sm"
                            className={cn(
                              'badge rounded-full badge-sm',
                              workspace.is_personal
                                ? 'badge-soft badge-secondary'
                                : 'badge-soft badge-warning',
                            )}
                          >
                            {capitalize(
                              workspace.is_personal
                                ? t('workspace.type.personal', 'Personnel')
                                : t('workspace.type.shared', 'Partagé'),
                            )}
                          </Typography>
                          <Typography
                            as="span"
                            variant="body-sm"
                            className={cn(
                              'badge rounded-full badge-soft badge-sm badge-secondary',
                            )}
                          >
                            {getRoleLabel(member.role)}
                          </Typography>
                        </div>
                        <Typography
                          as="span"
                          variant="body-sm"
                          tone="muted"
                          className="flex w-fit items-center gap-1 rounded-full"
                        >
                          {workspace.users_count === 1 ? (
                            <UserIcon className="h-3.5 w-3.5" />
                          ) : (
                            <UsersIcon className="h-3.5 w-3.5" />
                          )}
                          <Typography as="span" variant="body-sm">
                            {workspace.users_count}
                          </Typography>
                          <Typography
                            as="span"
                            variant="body-sm"
                            tone="inherit"
                          >
                            {pluralize(
                              t('workspace.member', 'membre'),
                              workspace.users_count,
                            )}
                          </Typography>
                        </Typography>
                      </div>
                      <span className="flex w-full justify-end text-muted-foreground/80">
                        <Typography as="span" variant="body-sm" tone="inherit">
                          {last_update}
                        </Typography>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            {can.create_workspace && (
              <button
                className="card h-auto flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-secondary/20 bg-none text-secondary card-sm hover:border-secondary/60 hover:bg-secondary/5"
                onClick={() => openWorkspaceCreationModal()}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary/10">
                  <PlusIcon className="h-5 w-5 text-secondary/60" />
                </span>
                <Typography as="span" variant="body-sm" tone="inherit">
                  {t('workspace.create.newSpace', 'Nouvel espace')}
                </Typography>
              </button>
            )}
          </div>
          {/* Empty State */}
          {workspaces.length === 0 && (
            <div className="row-start-4 flex flex-1 flex-col items-center justify-center">
              <Users className="mb-4 h-12 w-12 text-muted-foreground" />
              <Typography as="h3" variant="title" tone="muted" className="mb-2">
                {t('workspace.empty.title', 'Aucun groupe partagé')}
              </Typography>
              <Typography
                as="p"
                variant="body"
                tone="muted"
                className="mb-4 max-w-md text-center"
              >
                {t(
                  'workspace.empty.description',
                  "Créez votre premier groupe ou demandez une invitation pour collaborer avec d'autres personnes sur vos planifications de repas.",
                )}
              </Typography>
            </div>
          )}
        </div>
      </PageContainer>
      {dialogProps && <ConfirmDialog {...dialogProps} />}
      <WorkspaceInvitationModal workspace_data={workspace_data} />
      {can.create_workspace && <WorkspaceCreationModal />}
      <WorkspaceEditModal workspace_data={workspace_data} />
    </AppLayout>
  );
}
