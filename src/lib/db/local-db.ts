import { promises as fs } from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { summarizeReactions } from '@/lib/reactions';
import { generatePublicKey } from '@/lib/utils';
import type {
  LocalDatabaseSchema,
  Post,
  PostTag,
  Reaction,
  ReactionEmoji,
  User,
  Workspace,
} from '@/types/database';

if (typeof window !== 'undefined') {
  throw new Error('local-db.ts must only be imported on the server.');
}

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_PATH = path.join(DATA_DIR, 'pulselog.json');

const globalForDb = globalThis as typeof globalThis & {
  __pulselogDbQueue?: Promise<unknown>;
};

function enqueue<T>(task: () => Promise<T>): Promise<T> {
  const prev = globalForDb.__pulselogDbQueue ?? Promise.resolve();
  const next = prev.then(task, task);
  globalForDb.__pulselogDbQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

async function writeAtomic(data: LocalDatabaseSchema): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${DB_PATH}.${crypto.randomUUID()}.tmp`;
  const payload = JSON.stringify(data, null, 2);

  try {
    await fs.writeFile(tmpPath, payload, 'utf8');
    await fs.rename(tmpPath, DB_PATH);
  } catch (error) {
    await fs.unlink(tmpPath).catch(() => undefined);
    throw error;
  }
}

async function createInitialSeed(): Promise<LocalDatabaseSchema> {
  const now = Date.now();
  const userId = crypto.randomUUID();
  const workspaceId = crypto.randomUUID();
  const publishedPostId = crypto.randomUUID();
  const draftPostId = crypto.randomUUID();
  const passwordHash = await bcrypt.hash('password123', 10);

  const demoUser: User = {
    id: userId,
    email: 'demo@pulselog.dev',
    password_hash: passwordHash,
    created_at: new Date(now - 7 * 24 * 60 * 60 * 1000).toISOString(),
  };

  const demoWorkspace: Workspace = {
    id: workspaceId,
    owner_id: userId,
    name: 'Acme Cloud',
    public_key: 'pub_AcmeDemo2026Key1',
    brand_color: '#6366f1',
    created_at: new Date(now - 6 * 24 * 60 * 60 * 1000).toISOString(),
  };

  const publishedAt = new Date(now - 24 * 60 * 60 * 1000).toISOString();

  const posts: Post[] = [
    {
      id: publishedPostId,
      workspace_id: workspaceId,
      title: 'Instant CSV & JSON exports',
      body_markdown:
        '## Export your data in one click\n\nYou can now export filtered analytics views directly to **CSV** or **JSON**.\n\n- Preserves active date ranges and filters\n- Streams large datasets without blocking the UI\n- Works across all [team workspaces](https://example.com)',
      tag: 'New',
      is_published: true,
      published_at: publishedAt,
      created_at: publishedAt,
    },
    {
      id: draftPostId,
      workspace_id: workspaceId,
      title: 'Keyboard shortcuts & faster workspace switching',
      body_markdown:
        'We are adding quick command shortcuts and reducing cold navigation latency by **45%** across multi-tenant dashboards.\n\n- Instant workspace switching\n- Draft preview polish',
      tag: 'Improvement',
      is_published: false,
      published_at: null,
      created_at: new Date(now - 2 * 60 * 60 * 1000).toISOString(),
    },
  ];

  const reactions: Reaction[] = [
    {
      id: crypto.randomUUID(),
      post_id: publishedPostId,
      visitor_hash: 'vis_seed_01',
      emoji: '🔥',
      created_at: publishedAt,
    },
    {
      id: crypto.randomUUID(),
      post_id: publishedPostId,
      visitor_hash: 'vis_seed_02',
      emoji: '🔥',
      created_at: publishedAt,
    },
    {
      id: crypto.randomUUID(),
      post_id: publishedPostId,
      visitor_hash: 'vis_seed_03',
      emoji: '❤️',
      created_at: publishedAt,
    },
    {
      id: crypto.randomUUID(),
      post_id: publishedPostId,
      visitor_hash: 'vis_seed_04',
      emoji: '👍',
      created_at: publishedAt,
    },
  ];

  return {
    users: [demoUser],
    workspaces: [demoWorkspace],
    posts,
    reactions,
  };
}

async function readOrInitRaw(): Promise<LocalDatabaseSchema> {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalDatabaseSchema>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      workspaces: Array.isArray(parsed.workspaces) ? parsed.workspaces : [],
      posts: Array.isArray(parsed.posts) ? parsed.posts : [],
      reactions: Array.isArray(parsed.reactions) ? parsed.reactions : [],
    };
  } catch (error) {
    const nodeError = error as NodeJS.ErrnoException;
    if (nodeError.code === 'ENOENT') {
      const seed = await createInitialSeed();
      await writeAtomic(seed);
      return seed;
    }
    throw error;
  }
}

async function readDb(): Promise<LocalDatabaseSchema> {
  return enqueue(() => readOrInitRaw());
}

async function mutateDb<T>(
  mutator: (db: LocalDatabaseSchema) => Promise<{ result: T; dirty?: boolean }> | { result: T; dirty?: boolean }
): Promise<T> {
  return enqueue(async () => {
    const db = await readOrInitRaw();
    const { result, dirty = true } = await mutator(db);
    if (dirty) {
      await writeAtomic(db);
    }
    return result;
  });
}

// ============================================================================
// Users
// ============================================================================

export async function findUserByEmail(email: string): Promise<User | null> {
  const normalized = email.trim().toLowerCase();
  const db = await readDb();
  return db.users.find((u) => u.email.toLowerCase() === normalized) ?? null;
}

export async function findUserById(id: string): Promise<User | null> {
  const db = await readDb();
  return db.users.find((u) => u.id === id) ?? null;
}

export async function createUser(
  email: string,
  passwordHash: string
): Promise<User> {
  const normalized = email.trim().toLowerCase();
  return mutateDb((db) => {
    const existing = db.users.find(
      (u) => u.email.toLowerCase() === normalized
    );
    if (existing) {
      throw new Error('An account with this email already exists.');
    }

    const user: User = {
      id: crypto.randomUUID(),
      email: normalized,
      password_hash: passwordHash,
      created_at: new Date().toISOString(),
    };
    db.users.push(user);
    return { result: user };
  });
}

// ============================================================================
// Workspaces
// ============================================================================

export async function getWorkspacesByOwner(
  ownerId: string
): Promise<Workspace[]> {
  const db = await readDb();
  return db.workspaces
    .filter((w) => w.owner_id === ownerId)
    .sort((a, b) => a.created_at.localeCompare(b.created_at));
}

export async function getWorkspaceByIdForOwner(
  workspaceId: string,
  ownerId: string
): Promise<Workspace | null> {
  const db = await readDb();
  return (
    db.workspaces.find(
      (w) => w.id === workspaceId && w.owner_id === ownerId
    ) ?? null
  );
}

export async function getWorkspaceByPublicKey(
  publicKey: string
): Promise<Workspace | null> {
  const db = await readDb();
  return db.workspaces.find((w) => w.public_key === publicKey) ?? null;
}

export async function createWorkspace(input: {
  ownerId: string;
  name: string;
  brandColor?: string;
}): Promise<Workspace> {
  return mutateDb((db) => {
    let publicKey = generatePublicKey();
    while (db.workspaces.some((w) => w.public_key === publicKey)) {
      publicKey = generatePublicKey();
    }

    const workspace: Workspace = {
      id: crypto.randomUUID(),
      owner_id: input.ownerId,
      name: input.name.trim(),
      public_key: publicKey,
      brand_color: input.brandColor ?? '#6366f1',
      created_at: new Date().toISOString(),
    };

    db.workspaces.push(workspace);
    return { result: workspace };
  });
}

export async function updateWorkspaceForOwner(input: {
  workspaceId: string;
  ownerId: string;
  name: string;
  brandColor: string;
}): Promise<Workspace | null> {
  return mutateDb<Workspace | null>((db) => {
    const workspace = db.workspaces.find(
      (w) => w.id === input.workspaceId && w.owner_id === input.ownerId
    );
    if (!workspace) {
      return { result: null, dirty: false };
    }

    workspace.name = input.name.trim();
    workspace.brand_color = input.brandColor.trim().toLowerCase();
    return { result: workspace };
  });
}

// ============================================================================
// Posts & Reactions
// ============================================================================

export async function getPostsForWorkspace(workspaceId: string) {
  const db = await readDb();
  const posts = db.posts
    .filter((p) => p.workspace_id === workspaceId)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));

  return posts.map((post) => {
    const postReactions = db.reactions.filter((r) => r.post_id === post.id);
    const { counts } = summarizeReactions(postReactions);
    return {
      ...post,
      reactionCounts: counts,
    };
  });
}

export async function getPublishedPostsForWorkspace(
  workspaceId: string,
  options?: { limit?: number; visitorHash?: string | null }
) {
  const limit = options?.limit ?? 25;
  const visitorHash = options?.visitorHash ?? null;
  const db = await readDb();

  const posts = db.posts
    .filter((p) => p.workspace_id === workspaceId && p.is_published)
    .sort((a, b) => {
      const aDate = a.published_at ?? a.created_at;
      const bDate = b.published_at ?? b.created_at;
      return bDate.localeCompare(aDate);
    })
    .slice(0, limit);

  return posts.map((post) => {
    const postReactions = db.reactions.filter((r) => r.post_id === post.id);
    const { counts, userReactions } = summarizeReactions(
      postReactions,
      visitorHash
    );
    return {
      ...post,
      reactions: counts,
      userReactions,
    };
  });
}

export async function savePostForOwner(input: {
  postId?: string;
  workspaceId: string;
  ownerId: string;
  title: string;
  tag: PostTag;
  bodyMarkdown: string;
  intent: 'draft' | 'publish';
}): Promise<{ post: Post | null; error: string | null }> {
  return mutateDb<{ post: Post | null; error: string | null }>((db) => {
    const workspace = db.workspaces.find(
      (w) => w.id === input.workspaceId && w.owner_id === input.ownerId
    );
    if (!workspace) {
      return {
        result: { post: null, error: 'Workspace not found or access denied.' },
        dirty: false,
      };
    }

    const isPublished = input.intent === 'publish';
    const nowIso = new Date().toISOString();

    if (input.postId) {
      const post = db.posts.find(
        (p) => p.id === input.postId && p.workspace_id === input.workspaceId
      );
      if (!post) {
        return {
          result: { post: null, error: 'Post not found or access denied.' },
          dirty: false,
        };
      }

      post.title = input.title;
      post.tag = input.tag;
      post.body_markdown = input.bodyMarkdown;
      post.is_published = isPublished;
      post.published_at = isPublished ? (post.published_at ?? nowIso) : null;
      return { result: { post, error: null } };
    }

    const newPost: Post = {
      id: crypto.randomUUID(),
      workspace_id: input.workspaceId,
      title: input.title,
      body_markdown: input.bodyMarkdown,
      tag: input.tag,
      is_published: isPublished,
      published_at: isPublished ? nowIso : null,
      created_at: nowIso,
    };
    db.posts.push(newPost);
    return { result: { post: newPost, error: null } };
  });
}

export async function togglePostPublishForOwner(input: {
  postId: string;
  workspaceId: string;
  ownerId: string;
  publish: boolean;
}): Promise<{ post: Post | null; error: string | null }> {
  return mutateDb<{ post: Post | null; error: string | null }>((db) => {
    const workspace = db.workspaces.find(
      (w) => w.id === input.workspaceId && w.owner_id === input.ownerId
    );
    if (!workspace) {
      return {
        result: { post: null, error: 'Workspace not found or access denied.' },
        dirty: false,
      };
    }

    const post = db.posts.find(
      (p) => p.id === input.postId && p.workspace_id === input.workspaceId
    );
    if (!post) {
      return {
        result: { post: null, error: 'Post not found or access denied.' },
        dirty: false,
      };
    }

    post.is_published = input.publish;
    post.published_at = input.publish ? new Date().toISOString() : null;
    return { result: { post, error: null } };
  });
}

export async function deletePostForOwner(input: {
  postId: string;
  workspaceId: string;
  ownerId: string;
}): Promise<{ deleted: boolean; error: string | null }> {
  return mutateDb<{ deleted: boolean; error: string | null }>((db) => {
    const workspace = db.workspaces.find(
      (w) => w.id === input.workspaceId && w.owner_id === input.ownerId
    );
    if (!workspace) {
      return {
        result: { deleted: false, error: 'Workspace not found or access denied.' },
        dirty: false,
      };
    }

    const index = db.posts.findIndex(
      (p) => p.id === input.postId && p.workspace_id === input.workspaceId
    );
    if (index === -1) {
      return {
        result: { deleted: false, error: 'Post not found or access denied.' },
        dirty: false,
      };
    }

    db.posts.splice(index, 1);
    db.reactions = db.reactions.filter((r) => r.post_id !== input.postId);
    return { result: { deleted: true, error: null } };
  });
}

export async function togglePublishedPostReaction(input: {
  postId: string;
  visitorHash: string;
  emoji: ReactionEmoji;
}) {
  return mutateDb((db) => {
    const post = db.posts.find(
      (p) => p.id === input.postId && p.is_published
    );
    if (!post) {
      return { result: null, dirty: false };
    }

    const existingIdx = db.reactions.findIndex(
      (r) =>
        r.post_id === input.postId &&
        r.visitor_hash === input.visitorHash &&
        r.emoji === input.emoji
    );

    let reacted = false;
    if (existingIdx !== -1) {
      db.reactions.splice(existingIdx, 1);
    } else {
      db.reactions.push({
        id: crypto.randomUUID(),
        post_id: input.postId,
        visitor_hash: input.visitorHash,
        emoji: input.emoji,
        created_at: new Date().toISOString(),
      });
      reacted = true;
    }

    const postReactions = db.reactions.filter(
      (r) => r.post_id === input.postId
    );
    const { counts, userReactions } = summarizeReactions(
      postReactions,
      input.visitorHash
    );

    return {
      result: {
        post_id: input.postId,
        reacted,
        reactions: counts,
        user_reactions: userReactions,
      },
    };
  });
}
