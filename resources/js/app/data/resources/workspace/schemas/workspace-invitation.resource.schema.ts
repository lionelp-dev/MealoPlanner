import { WorkspaceSentInvitationResourceData } from '@/types/generated';
import z from 'zod';

export const workspaceInvitationResourceSchema = z.object({
  id: z.number(),
  workspace_id: z.number(),
  workspace_name: z.string().nullable(),
  workspace_users_count: z.number().nullable(),
  email: z.string(),
  role: z.string(),
  expires_at: z.string(),
  invited_by: z.object({
    name: z.string(),
  }),
  can: z.object({ delete: z.boolean() }),
}) satisfies z.ZodType<WorkspaceSentInvitationResourceData>;

export const workspaceReceivedInvitationResourceSchema =
  workspaceInvitationResourceSchema.omit({ can: true }).extend({
    token: z.string(),
    can: z.object({ accept: z.boolean(), decline: z.boolean() }),
  }) satisfies z.ZodType<
    import('@/types/generated').WorkspaceReceivedInvitationResourceData
  >;
