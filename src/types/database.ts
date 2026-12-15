export type PostTag = 'New' | 'Improvement' | 'Bug Fix';

export type ReactionEmoji = '🔥' | '❤️' | '👍';

export type User = {
  id: string;
  email: string;
  password_hash: string;
  created_at: string;
};

export type Workspace = {
  id: string;
  owner_id: string;
  name: string;
  public_key: string;
  brand_color: string;
  created_at: string;
};

export type Post = {
  id: string;
  workspace_id: string;
  title: string;
  body_markdown: string;
  tag: PostTag;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
};

export type Reaction = {
  id: string;
  post_id: string;
  visitor_hash: string;
  emoji: ReactionEmoji;
  created_at: string;
};

export type LocalDatabaseSchema = {
  users: User[];
  workspaces: Workspace[];
  posts: Post[];
  reactions: Reaction[];
};
