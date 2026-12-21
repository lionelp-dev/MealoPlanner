import { createGenericContext } from '@/app/hooks/use-generic-context';
import { useWorkspaceRefresh } from '@/app/hooks/use-workspace-refresh';
import { SharedData, WorkspaceData } from '@/types';
import { usePage, usePoll } from '@inertiajs/react';
import { PropsWithChildren, useMemo } from 'react';

type PageProps = SharedData & {
  active_workspace_id: number;
  workspace_data: WorkspaceData;
  can: import('@/types/generated').WorkspacePagePermissionsData;
};

export const {
  Provider: WorkspaceProvider,
  useContextValue: useWorkspaceContextValue,
} = createGenericContext<PageProps & { url: string }>();

export function WorkspaceInertiaAdapter({ children }: PropsWithChildren) {
  const url = usePage().url;
  const pageProps = usePage<PageProps>().props;
  useWorkspaceRefresh(pageProps.active_workspace_id, pageProps.workspace_data);
  const data = useMemo(() => ({ ...pageProps, url }), [pageProps, url]);

  usePoll(15000, {
    only: ['workspace_data', 'active_workspace_id', 'can'],
  });

  return (
    <WorkspaceProvider
      key={JSON.stringify([
        data.active_workspace_id,
        data.workspace_data.workspaces.map((w) => [w.id, w.can]),
        data.can,
      ])}
      data={data}
    >
      {children}
    </WorkspaceProvider>
  );
}
