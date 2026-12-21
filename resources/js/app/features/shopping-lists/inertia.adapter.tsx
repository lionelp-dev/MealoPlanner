import { createGenericContext } from '@/app/hooks/use-generic-context';
import { useWorkspaceRefresh } from '@/app/hooks/use-workspace-refresh';
import { SharedData } from '@/types';
import { ShoppingList } from '@/types';
import { WorkspaceData } from '@/types';
import { usePage } from '@inertiajs/react';
import { PropsWithChildren, useMemo } from 'react';

type PageProps = SharedData & {
  active_workspace_id: number;
  shopping_list_data: ShoppingList;
  weekStart: string;
  workspace_data: WorkspaceData;
  can: import('@/types/generated').ShoppingListPermissionsData;
};

export const {
  Provider: ShoppingListsProvider,
  useContextValue: useShoppingListsContextValue,
} = createGenericContext<PageProps & { url: string }>();

export function ShoppingListsInertiaAdapter({ children }: PropsWithChildren) {
  const url = usePage().url;
  const pageProps = usePage<PageProps>().props;
  useWorkspaceRefresh(pageProps.active_workspace_id, pageProps.workspace_data);
  const data = useMemo(() => ({ ...pageProps, url }), [pageProps, url]);
  return (
    <ShoppingListsProvider
      key={JSON.stringify([
        data.active_workspace_id,
        data.workspace_data.workspaces.map((w) => [w.id, w.can]),
        data.can,
      ])}
      data={data}
    >
      {children}
    </ShoppingListsProvider>
  );
}
