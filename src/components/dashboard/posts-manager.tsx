'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Calendar,
  EyeOff,
  FileText,
  Globe,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  deletePostAction,
  togglePostPublishAction,
} from '@/app/dashboard/actions';
import { PostDrawer } from '@/components/dashboard/post-drawer';
import { TagBadge } from '@/components/dashboard/tag-badge';
import { REACTION_EMOJIS, type PostWithReactions } from '@/lib/dashboard/types';

interface PostsManagerProps {
  workspaceId: string;
  posts: PostWithReactions[];
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function PostsManager({ workspaceId, posts }: PostsManagerProps) {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<PostWithReactions | null>(null);
  const [confirmDeletePost, setConfirmDeletePost] =
    useState<PostWithReactions | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyPostId, setBusyPostId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function openNewPost() {
    setEditingPost(null);
    setDrawerOpen(true);
  }

  function openEditPost(post: PostWithReactions) {
    setEditingPost(post);
    setDrawerOpen(true);
  }

  function handleTogglePublish(post: PostWithReactions) {
    setActionError(null);
    setBusyPostId(post.id);

    startTransition(async () => {
      const result = await togglePostPublishAction({
        postId: post.id,
        workspaceId,
        publish: !post.is_published,
      });

      setBusyPostId(null);
      if (result.error) {
        setActionError(result.error);
        return;
      }

      router.refresh();
    });
  }

  function handleConfirmDelete() {
    if (!confirmDeletePost) return;
    const targetId = confirmDeletePost.id;
    setActionError(null);
    setBusyPostId(targetId);

    startTransition(async () => {
      const result = await deletePostAction({
        postId: targetId,
        workspaceId,
      });

      setBusyPostId(null);
      if (result.error) {
        setActionError(result.error);
        return;
      }

      setConfirmDeletePost(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
            Changelog Posts
          </h1>
          <p className="mt-1 text-sm text-zinc-600">
            Draft, publish, and track reactions across your product updates.
          </p>
        </div>

        <button
          type="button"
          data-tour="new-post-btn"
          onClick={openNewPost}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500"
        >
          <Plus className="h-4 w-4" />
          New Post
        </button>
      </div>

      {actionError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {posts.length === 0 ? (
        <div
          data-tour="posts-list"
          className="rounded-2xl border border-dashed border-zinc-300 bg-white px-6 py-14 text-center"
        >
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <FileText className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-zinc-950">
            No changelog posts yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-sm text-sm text-zinc-600">
            Create your first update to announce new features, improvements, or
            bug fixes to your users.
          </p>
          <button
            type="button"
            onClick={openNewPost}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500"
          >
            <Plus className="h-4 w-4" />
            Write your first post
          </button>
        </div>
      ) : (
        <div
          data-tour="posts-list"
          className="divide-y divide-zinc-200 overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs"
        >
          {posts.map((post) => {
            const isRowBusy = isPending && busyPostId === post.id;

            return (
              <div
                key={post.id}
                className="flex flex-col justify-between gap-4 p-5 transition hover:bg-zinc-50/60 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        post.is_published
                          ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200'
                          : 'bg-zinc-100 text-zinc-600 ring-1 ring-zinc-200'
                      }`}
                    >
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${
                          post.is_published ? 'bg-emerald-500' : 'bg-zinc-400'
                        }`}
                      />
                      {post.is_published ? 'Published' : 'Draft'}
                    </span>

                    <TagBadge tag={post.tag} />

                    <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
                      <Calendar className="h-3.5 w-3.5 text-zinc-400" />
                      {post.is_published && post.published_at
                        ? `Published ${formatDate(post.published_at)}`
                        : `Created ${formatDate(post.created_at)}`}
                    </span>
                  </div>

                  <h3 className="truncate text-base font-semibold text-zinc-950">
                    {post.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-2">
                    {REACTION_EMOJIS.map((emoji) => (
                      <span
                        key={emoji}
                        className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-xs text-zinc-700 tabular-nums"
                      >
                        <span>{emoji}</span>
                        <span>{post.reactionCounts[emoji]}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isRowBusy}
                    onClick={() => handleTogglePublish(post)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50"
                  >
                    {isRowBusy ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : post.is_published ? (
                      <EyeOff className="h-3.5 w-3.5 text-zinc-500" />
                    ) : (
                      <Globe className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                    {post.is_published ? 'Unpublish' : 'Publish'}
                  </button>

                  <button
                    type="button"
                    disabled={isRowBusy}
                    onClick={() => openEditPost(post)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 disabled:opacity-50"
                  >
                    <Pencil className="h-3.5 w-3.5 text-zinc-500" />
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={isRowBusy}
                    onClick={() => setConfirmDeletePost(post)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-red-600 transition hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
                    aria-label={`Delete ${post.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {drawerOpen && (
        <PostDrawer
          key={editingPost?.id ?? 'new'}
          workspaceId={workspaceId}
          post={editingPost}
          onClose={() => setDrawerOpen(false)}
        />
      )}

      {confirmDeletePost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-post-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-6 shadow-xl">
            <h2
              id="delete-post-title"
              className="text-lg font-semibold text-zinc-950"
            >
              Delete changelog post?
            </h2>
            <p className="mt-2 text-sm text-zinc-600">
              This will permanently delete{' '}
              <span className="font-medium text-zinc-900">
                {confirmDeletePost.title}
              </span>{' '}
              and all associated reactions. This action cannot be undone.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isPending}
                onClick={() => setConfirmDeletePost(null)}
                className="rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-red-500 disabled:opacity-60"
              >
                {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete post
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
