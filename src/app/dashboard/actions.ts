'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { clearSessionCookie, getSessionUser } from '@/lib/auth/server-session';
import { POST_TAGS } from '@/lib/dashboard/types';
import { ACTIVE_WORKSPACE_COOKIE } from '@/lib/dashboard/workspace';
import {
  createWorkspace,
  deletePostForOwner,
  getWorkspaceByIdForOwner,
  savePostForOwner,
  togglePostPublishForOwner,
  updateWorkspaceForOwner,
} from '@/lib/db/local-db';
import type { PostTag } from '@/types/database';

export interface ActionResult {
  error: string | null;
  success?: boolean;
}

export type CreateWorkspaceState = ActionResult;

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;

function isValidPostTag(value: string): value is PostTag {
  return (POST_TAGS as readonly string[]).includes(value);
}

export async function createWorkspaceAction(
  _prevState: CreateWorkspaceState,
  formData: FormData
): Promise<CreateWorkspaceState> {
  const rawName = formData.get('name');
  const name = typeof rawName === 'string' ? rawName.trim() : '';

  if (name.length < 2) {
    return { error: 'Please enter a name with at least 2 characters.' };
  }

  if (name.length > 80) {
    return { error: 'Workspace name must be 80 characters or fewer.' };
  }

  const session = await getSessionUser();
  if (!session) {
    return { error: 'Your session has expired. Please sign in again.' };
  }

  const workspace = await createWorkspace({
    ownerId: session.userId,
    name,
    brandColor: '#6366f1',
  });

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_WORKSPACE_COOKIE, workspace.id, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
  });

  revalidatePath('/dashboard', 'layout');
  return { error: null, success: true };
}

export async function selectWorkspaceAction(
  workspaceId: string
): Promise<ActionResult> {
  const session = await getSessionUser();
  if (!session) {
    return { error: 'Your session has expired. Please sign in again.' };
  }

  const workspace = await getWorkspaceByIdForOwner(workspaceId, session.userId);
  if (!workspace) {
    return { error: 'Workspace not found or access denied.' };
  }

  const cookieStore = await cookies();
  cookieStore.set(ACTIVE_WORKSPACE_COOKIE, workspaceId, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
  });

  revalidatePath('/dashboard', 'layout');
  return { error: null, success: true };
}

export async function updateWorkspaceAppearanceAction(input: {
  workspaceId: string;
  name: string;
  brandColor: string;
}): Promise<ActionResult> {
  const name = input.name.trim();
  const brandColor = input.brandColor.trim();

  if (name.length < 2 || name.length > 80) {
    return { error: 'Workspace name must be between 2 and 80 characters.' };
  }

  if (!HEX_COLOR_RE.test(brandColor)) {
    return {
      error: 'Brand color must be a valid 6-digit hex color (e.g. #6366f1).',
    };
  }

  const session = await getSessionUser();
  if (!session) {
    return { error: 'Your session has expired. Please sign in again.' };
  }

  const updated = await updateWorkspaceForOwner({
    workspaceId: input.workspaceId,
    ownerId: session.userId,
    name,
    brandColor,
  });

  if (!updated) {
    return { error: 'Workspace not found or access denied.' };
  }

  revalidatePath('/dashboard', 'layout');
  return { error: null, success: true };
}

export async function savePostAction(input: {
  postId?: string;
  workspaceId: string;
  title: string;
  tag: string;
  bodyMarkdown: string;
  intent: 'draft' | 'publish';
}): Promise<ActionResult> {
  const title = input.title.trim();
  const bodyMarkdown = input.bodyMarkdown.trim();

  if (title.length < 2 || title.length > 160) {
    return { error: 'Post title must be between 2 and 160 characters.' };
  }

  if (!isValidPostTag(input.tag)) {
    return { error: 'Invalid post tag selected.' };
  }

  if (bodyMarkdown.length === 0) {
    return { error: 'Post content cannot be empty.' };
  }

  const session = await getSessionUser();
  if (!session) {
    return { error: 'Your session has expired. Please sign in again.' };
  }

  const result = await savePostForOwner({
    postId: input.postId,
    workspaceId: input.workspaceId,
    ownerId: session.userId,
    title,
    tag: input.tag,
    bodyMarkdown,
    intent: input.intent,
  });

  if (result.error) {
    return { error: result.error };
  }

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/appearance');
  return { error: null, success: true };
}

export async function togglePostPublishAction(input: {
  postId: string;
  workspaceId: string;
  publish: boolean;
}): Promise<ActionResult> {
  const session = await getSessionUser();
  if (!session) {
    return { error: 'Your session has expired. Please sign in again.' };
  }

  const result = await togglePostPublishForOwner({
    postId: input.postId,
    workspaceId: input.workspaceId,
    ownerId: session.userId,
    publish: input.publish,
  });

  if (result.error) {
    return { error: result.error };
  }

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/appearance');
  return { error: null, success: true };
}

export async function deletePostAction(input: {
  postId: string;
  workspaceId: string;
}): Promise<ActionResult> {
  const session = await getSessionUser();
  if (!session) {
    return { error: 'Your session has expired. Please sign in again.' };
  }

  const result = await deletePostForOwner({
    postId: input.postId,
    workspaceId: input.workspaceId,
    ownerId: session.userId,
  });

  if (result.error) {
    return { error: result.error };
  }

  revalidatePath('/dashboard');
  revalidatePath('/dashboard/appearance');
  return { error: null, success: true };
}

export async function signOutAction() {
  await clearSessionCookie();
  redirect('/login');
}
