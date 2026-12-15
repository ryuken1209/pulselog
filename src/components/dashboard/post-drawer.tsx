'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Columns2,
  Eye,
  Loader2,
  PenLine,
  Send,
  X,
} from 'lucide-react';
import { savePostAction } from '@/app/dashboard/actions';
import { MarkdownPreview } from '@/components/dashboard/markdown-preview';
import { POST_TAGS, type PostWithReactions } from '@/lib/dashboard/types';
import type { PostTag } from '@/types/database';

interface PostDrawerProps {
  workspaceId: string;
  post: PostWithReactions | null;
  onClose: () => void;
}

type EditorViewMode = 'split' | 'write' | 'preview';

export function PostDrawer({
  workspaceId,
  post,
  onClose,
}: PostDrawerProps) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? '');
  const [tag, setTag] = useState<PostTag>(post?.tag ?? 'New');
  const [bodyMarkdown, setBodyMarkdown] = useState(post?.body_markdown ?? '');
  const [viewMode, setViewMode] = useState<EditorViewMode>('split');
  const [error, setError] = useState<string | null>(null);
  const [pendingIntent, setPendingIntent] = useState<'draft' | 'publish' | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape' && !isPending) {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPending, onClose]);

  function handleSave(intent: 'draft' | 'publish') {
    setError(null);
    setPendingIntent(intent);

    startTransition(async () => {
      const result = await savePostAction({
        postId: post?.id,
        workspaceId,
        title,
        tag,
        bodyMarkdown,
        intent,
      });

      if (result.error) {
        setError(result.error);
        setPendingIntent(null);
        return;
      }

      setPendingIntent(null);
      router.refresh();
      onClose();
    });
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-950/40 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-drawer-title"
    >
      <div
        className="flex-1"
        onClick={() => {
          if (!isPending) onClose();
        }}
      />

      <div className="flex h-full w-full max-w-4xl flex-col border-l border-zinc-200 bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
          <div>
            <h2
              id="post-drawer-title"
              className="text-lg font-semibold text-zinc-950"
            >
              {post ? 'Edit Post' : 'New Post'}
            </h2>
            <p className="text-xs text-zinc-500">
              Write release notes in Markdown and preview before publishing.
            </p>
          </div>
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700 disabled:opacity-50"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="post-title"
                className="block text-sm font-medium text-zinc-800"
              >
                Title
              </label>
              <input
                id="post-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={160}
                placeholder="e.g. Faster CSV exports & dark mode fixes"
                className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="post-tag"
                className="block text-sm font-medium text-zinc-800"
              >
                Tag
              </label>
              <select
                id="post-tag"
                value={tag}
                onChange={(e) => setTag(e.target.value as PostTag)}
                className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-950 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {POST_TAGS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Markdown Editor + Side-by-Side / Live Preview Tabs */}
          <div>
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="post-markdown"
                className="text-sm font-medium text-zinc-800"
              >
                Content (Markdown)
              </label>

              <div
                role="tablist"
                aria-label="Markdown editor view mode"
                className="inline-flex rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 text-xs font-medium"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'split'}
                  onClick={() => setViewMode('split')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
                    viewMode === 'split'
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Columns2 className="h-3.5 w-3.5" />
                  Side-by-side
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'write'}
                  onClick={() => setViewMode('write')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
                    viewMode === 'write'
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <PenLine className="h-3.5 w-3.5" />
                  Write
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={viewMode === 'preview'}
                  onClick={() => setViewMode('preview')}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 transition ${
                    viewMode === 'preview'
                      ? 'bg-white text-zinc-950 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  Live Preview
                </button>
              </div>
            </div>

            <div
              className={`grid gap-4 ${
                viewMode === 'split' ? 'md:grid-cols-2' : 'grid-cols-1'
              }`}
            >
              {(viewMode === 'split' || viewMode === 'write') && (
                <textarea
                  id="post-markdown"
                  value={bodyMarkdown}
                  onChange={(e) => setBodyMarkdown(e.target.value)}
                  rows={15}
                  placeholder={`## What's new\n\n- Added instant filtering across all exports\n- Improved mobile drawer transitions\n\n[Read the docs](https://example.com)`}
                  className="block min-h-80 w-full resize-y rounded-xl border border-zinc-200 bg-white p-3.5 font-mono text-xs leading-relaxed text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              )}

              {(viewMode === 'split' || viewMode === 'preview') && (
                <div className="min-h-80 overflow-y-auto rounded-xl border border-zinc-200 bg-zinc-50/70 p-4">
                  <div className="mb-3 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
                    Live preview
                  </div>
                  <MarkdownPreview content={bodyMarkdown} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-200 bg-zinc-50/70 px-6 py-4">
          <button
            type="button"
            disabled={isPending}
            onClick={onClose}
            className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              disabled={isPending}
              onClick={() => handleSave('draft')}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition hover:bg-zinc-100 disabled:opacity-60"
            >
              {isPending && pendingIntent === 'draft' && (
                <Loader2 className="h-4 w-4 animate-spin" />
              )}
              Save as Draft
            </button>

            <button
              type="button"
              disabled={isPending}
              onClick={() => handleSave('publish')}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {isPending && pendingIntent === 'publish' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Publish Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
