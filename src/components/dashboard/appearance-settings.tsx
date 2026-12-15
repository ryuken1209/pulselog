'use client';

import { useState, useTransition, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import { updateWorkspaceAppearanceAction } from '@/app/dashboard/actions';
import { TagBadge } from '@/components/dashboard/tag-badge';
import type { DashboardWorkspace } from '@/lib/dashboard/types';
import type { PostTag } from '@/types/database';

interface PreviewPost {
  id: string;
  title: string;
  tag: PostTag;
  body_markdown: string;
  published_at: string | null;
}

interface AppearanceSettingsProps {
  workspace: DashboardWorkspace;
  recentPosts: PreviewPost[];
}

const PRESET_COLORS = [
  '#6366f1',
  '#0ea5e9',
  '#10b981',
  '#f59e0b',
  '#ec4899',
  '#18181b',
] as const;

const SAMPLE_POSTS: PreviewPost[] = [
  {
    id: 'sample-1',
    title: 'Instant CSV & JSON exports',
    tag: 'New',
    body_markdown:
      'Export filtered analytics tables in one click directly from your reports view.',
    published_at: null,
  },
  {
    id: 'sample-2',
    title: 'Faster workspace switching',
    tag: 'Improvement',
    body_markdown:
      'Reduced cold navigation latency across multi-tenant dashboards by 45%.',
    published_at: null,
  },
];

function getContrastTextColor(hex: string): string {
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return '#ffffff';
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65 ? '#09090b' : '#ffffff';
}

function toSafeHex(value: string, fallback: string): string {
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : fallback;
}

export function AppearanceSettings({
  workspace,
  recentPosts,
}: AppearanceSettingsProps) {
  const router = useRouter();
  const [name, setName] = useState(workspace.name);
  const [brandColor, setBrandColor] = useState(workspace.brand_color);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [isPending, startTransition] = useTransition();

  const previewColor = toSafeHex(brandColor, '#6366f1');
  const contrastText = getContrastTextColor(previewColor);
  const previewPosts =
    recentPosts.length > 0 ? recentPosts.slice(0, 2) : SAMPLE_POSTS;

  function handleColorInputChange(raw: string) {
    setSaved(false);
    const normalized = raw.startsWith('#') ? raw : `#${raw}`;
    setBrandColor(normalized.slice(0, 7));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);

    startTransition(async () => {
      const result = await updateWorkspaceAppearanceAction({
        workspaceId: workspace.id,
        name,
        brandColor,
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      setSaved(true);
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
          Widget Appearance
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Customize your workspace name and brand color to match your product UI.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Settings Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs lg:col-span-5"
        >
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {saved && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>Appearance settings saved.</span>
            </div>
          )}

          <div>
            <label
              htmlFor="appearance-workspace-name"
              className="block text-sm font-medium text-zinc-800"
            >
              Workspace Name
            </label>
            <input
              id="appearance-workspace-name"
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => {
                setSaved(false);
                setName(e.target.value);
              }}
              className="mt-1.5 block w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-950 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
            <p className="mt-1.5 text-xs text-zinc-500">
              Shown in the floating changelog drawer header.
            </p>
          </div>

          <div>
            <label
              htmlFor="brand-color-hex"
              className="block text-sm font-medium text-zinc-800"
            >
              Brand Color
            </label>

            <div className="mt-1.5 flex items-center gap-3">
              <input
                type="color"
                aria-label="Pick brand color"
                value={previewColor}
                onChange={(e) => {
                  setSaved(false);
                  setBrandColor(e.target.value);
                }}
                className="h-10 w-12 cursor-pointer rounded-lg border border-zinc-200 bg-white p-1"
              />
              <input
                id="brand-color-hex"
                type="text"
                value={brandColor}
                onChange={(e) => handleColorInputChange(e.target.value)}
                placeholder="#6366f1"
                maxLength={7}
                className="block w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 font-mono text-sm text-zinc-950 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setSaved(false);
                    setBrandColor(preset);
                  }}
                  aria-label={`Select preset color ${preset}`}
                  className={`h-6 w-6 rounded-full border transition ${
                    previewColor.toLowerCase() === preset
                      ? 'scale-110 border-zinc-900 ring-2 ring-zinc-900/20'
                      : 'border-black/10 hover:scale-105'
                  }`}
                  style={{ backgroundColor: preset }}
                />
              ))}
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isPending}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500 disabled:opacity-60"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Appearance
            </button>
          </div>
        </form>

        {/* Live Visual Mockup of the Floating Widget Drawer */}
        <div className="rounded-2xl border border-zinc-200 bg-zinc-100/80 p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-xs font-medium tracking-wider text-zinc-500 uppercase">
              Live Widget Preview
            </span>
            <span className="text-xs text-zinc-500">Floating drawer</span>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-gradient-to-br from-white via-zinc-50 to-zinc-100 p-5 shadow-inner">
            {/* Mock host app background lines */}
            <div className="pointer-events-none mb-4 space-y-2 opacity-40">
              <div className="h-3 w-32 rounded bg-zinc-200" />
              <div className="h-2.5 w-48 rounded bg-zinc-200" />
            </div>

            {/* Mock Floating Drawer */}
            <div className="ml-auto w-full max-w-sm overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl">
              {/* Drawer Top Accent + Header */}
              <div
                className="h-1.5 w-full"
                style={{ backgroundColor: previewColor }}
              />
              <div className="flex items-center justify-between border-b border-zinc-100 px-4 py-3.5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                    style={{
                      backgroundColor: previewColor,
                      color: contrastText,
                    }}
                  >
                    {(name.trim()[0] || 'P').toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-zinc-950">
                      {name.trim() || 'Your App'}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Product updates &amp; changelog
                    </p>
                  </div>
                </div>
                <span className="rounded-md p-1 text-zinc-400">
                  <X className="h-4 w-4" />
                </span>
              </div>

              {/* Drawer Posts Feed */}
              <div className="divide-y divide-zinc-100">
                {previewPosts.map((item) => (
                  <div key={item.id} className="space-y-2 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <TagBadge tag={item.tag} />
                      <span className="text-[11px] text-zinc-400">
                        {item.published_at
                          ? new Date(item.published_at).toLocaleDateString(
                              'en-US',
                              { month: 'short', day: 'numeric' }
                            )
                          : 'Just now'}
                      </span>
                    </div>

                    <h4 className="text-sm font-semibold text-zinc-900">
                      {item.title}
                    </h4>

                    <p className="line-clamp-2 text-xs leading-relaxed text-zinc-600">
                      {item.body_markdown.replace(/[#*`>\[\]()]/g, '')}
                    </p>

                    <div className="flex items-center gap-1.5 pt-1">
                      <span
                        className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium"
                        style={{
                          borderColor: `${previewColor}40`,
                          backgroundColor: `${previewColor}14`,
                          color: previewColor,
                        }}
                      >
                        🔥 4
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-600">
                        ❤️ 2
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] text-zinc-600">
                        👍 1
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mock Floating Launcher Pill */}
            <div className="mt-4 flex justify-end">
              <div
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold shadow-lg"
                style={{
                  backgroundColor: previewColor,
                  color: contrastText,
                }}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>What&apos;s new</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
