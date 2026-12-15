import type { Post, PostTag, ReactionEmoji, Workspace } from '@/types/database';

export const POST_TAGS: readonly PostTag[] = ['New', 'Improvement', 'Bug Fix'];

export const REACTION_EMOJIS: readonly ReactionEmoji[] = ['🔥', '❤️', '👍'];

export type ReactionCounts = Record<ReactionEmoji, number>;

export type PostWithReactions = Post & {
  reactionCounts: ReactionCounts;
};

export type DashboardWorkspace = Pick<
  Workspace,
  'id' | 'name' | 'public_key' | 'brand_color' | 'created_at'
>;
