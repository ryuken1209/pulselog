import type { NextRequest } from 'next/server';
import { corsJson, corsPreflight } from '@/lib/cors';
import { togglePublishedPostReaction } from '@/lib/db/local-db';
import { isAllowedReactionEmoji } from '@/lib/reactions';

export const dynamic = 'force-dynamic';

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function OPTIONS() {
  return corsPreflight();
}

export async function POST(request: NextRequest) {
  let rawBody: unknown;

  try {
    rawBody = await request.json();
  } catch {
    return corsJson({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (!rawBody || typeof rawBody !== 'object') {
    return corsJson(
      { error: 'Request body must be a JSON object.' },
      { status: 400 }
    );
  }

  const body = rawBody as Record<string, unknown>;
  const postId = typeof body.post_id === 'string' ? body.post_id.trim() : '';
  const visitorHash =
    typeof body.visitor_hash === 'string' ? body.visitor_hash.trim() : '';
  const emoji = body.emoji;

  if (!postId || !UUID_RE.test(postId)) {
    return corsJson(
      { error: 'Invalid or missing post_id (must be a valid UUID).' },
      { status: 400 }
    );
  }

  if (!visitorHash || visitorHash.length > 128) {
    return corsJson(
      { error: 'Invalid or missing visitor_hash (1-128 characters).' },
      { status: 400 }
    );
  }

  if (!isAllowedReactionEmoji(emoji)) {
    return corsJson(
      { error: "Invalid emoji. Allowed values: '🔥', '❤️', '👍'." },
      { status: 400 }
    );
  }

  try {
    const result = await togglePublishedPostReaction({
      postId,
      visitorHash,
      emoji,
    });

    if (!result) {
      return corsJson(
        { error: 'Published post not found.' },
        { status: 404 }
      );
    }

    return corsJson(result, {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return corsJson(
      {
        error:
          err instanceof Error ? err.message : 'Failed to update reaction.',
      },
      { status: 500 }
    );
  }
}
