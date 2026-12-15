import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth/server-session';
import { getWorkspacesByOwner } from '@/lib/db/local-db';
import type { DashboardWorkspace } from './types';

export const ACTIVE_WORKSPACE_COOKIE = 'pulselog_workspace_id';

export interface DashboardContext {
  userId: string;
  userEmail: string;
  workspaces: DashboardWorkspace[];
  activeWorkspace: DashboardWorkspace | null;
  error: string | null;
}

export const getDashboardContext = cache(
  async (): Promise<DashboardContext> => {
    const session = await getSessionUser();
    if (!session) {
      redirect('/login');
    }

    const workspaces: DashboardWorkspace[] = (
      await getWorkspacesByOwner(session.userId)
    ).map((w) => ({
      id: w.id,
      name: w.name,
      public_key: w.public_key,
      brand_color: w.brand_color,
      created_at: w.created_at,
    }));

    const cookieStore = await cookies();
    const preferredId = cookieStore.get(ACTIVE_WORKSPACE_COOKIE)?.value;

    const activeWorkspace =
      workspaces.find((w) => w.id === preferredId) ?? workspaces[0] ?? null;

    return {
      userId: session.userId,
      userEmail: session.email,
      workspaces,
      activeWorkspace,
      error: null,
    };
  }
);
