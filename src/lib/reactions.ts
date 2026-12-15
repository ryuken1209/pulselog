import type { ReactionCounts } from '@/lib/dashboard/types';
import type { ReactionEmoji } from '@/types/database';

export const ALLOWED_REACTION_EMOJIS: readonly ReactionEmoji[] = [
  '🔥',
  '❤️',
  '👍',
];

export function isAllowedReactionEmoji(value: unknown): value is ReactionEmoji {
  return (
    typeof value === 'string' &&
    (ALLOWED_REACTION_EMOJIS as readonly string[]).includes(value)
  );
}

export function createEmptyReactionCounts(): ReactionCounts {
  return { '🔥': 0, '❤️': 0, '👍': 0 };
}

export interface ReactionRowLike {
  emoji: ReactionEmoji;
  visitor_hash?: string | null;
}

export function summarizeReactions(
  rows: readonly ReactionRowLike[] | null | undefined,
  visitorHash?: string | null
): { counts: ReactionCounts; userReactions: ReactionEmoji[] } {
  const counts = createEmptyReactionCounts();
  const userReactionSet = new Set<ReactionEmoji>();

  if (rows) {
    for (const row of rows) {
      if (row.emoji in counts) {
        counts[row.emoji] += 1;
      }
      if (visitorHash && row.visitor_hash === visitorHash) {
        userReactionSet.add(row.emoji);
      }
    }
  }

  return {
    counts,
    userReactions: ALLOWED_REACTION_EMOJIS.filter((emoji) =>
      userReactionSet.has(emoji)
    ),
  };
}
