import type { NextRequest } from 'next/server';
import { corsJson, corsPreflight } from '@/lib/cors';
import {
  getPublishedPostsForWorkspace,
  getWorkspaceByPublicKey,
} from '@/lib/db/local-db';

export const dynamic = 'force-dynamic';

export function OPTIONS() {
  return corsPreflight();
}

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const publicKey = searchParams.get('key')?.trim() ?? '';
  const visitorHash = searchParams.get('visitor')?.trim() || null;

  if (!publicKey) {
    return corsJson(
      { error: 'Missing required query parameter: key' },
      { status: 400 }
    );
  }

  try {
    const workspace = await getWorkspaceByPublicKey(publicKey);

    if (!workspace) {
      return corsJson({ error: 'Workspace not found' }, { status: 404 });
    }

    const posts = await getPublishedPostsForWorkspace(workspace.id, {
      limit: 25,
      visitorHash,
    });

    const formattedPosts = posts.map((post) => ({
      id: post.id,
      title: post.title,
      body_markdown: post.body_markdown,
      tag: post.tag,
      published_at: post.published_at,
      reactions: post.reactions,
      ...(visitorHash ? { user_reactions: post.userReactions } : {}),
    }));

    return corsJson(
      {
        workspace: {
          name: workspace.name,
          brand_color: workspace.brand_color,
        },
        posts: formattedPosts,
      },
      {
        status: 200,
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (err) {
    return corsJson(
      {
        error:
          err instanceof Error
            ? err.message
            : 'Failed to load changelog entries.',
      },
      { status: 500 }
    );
  }
}
