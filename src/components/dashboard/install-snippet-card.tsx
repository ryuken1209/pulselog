'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Check, Code2, Copy, ExternalLink, KeyRound } from 'lucide-react';
import { CopyKeyButton } from '@/components/dashboard/copy-key-button';
import type { DashboardWorkspace } from '@/lib/dashboard/types';

interface InstallSnippetCardProps {
  workspace: DashboardWorkspace;
  appUrl: string;
}

export function InstallSnippetCard({
  workspace,
  appUrl,
}: InstallSnippetCardProps) {
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const normalizedAppUrl = appUrl.replace(/\/$/, '');
  const scriptSnippet = `<script src="${normalizedAppUrl}/widget.js" data-key="${workspace.public_key}" async></script>`;

  async function handleCopySnippet() {
    try {
      await navigator.clipboard.writeText(scriptSnippet);
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts; ignore silently.
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-950">
          Install Snippet
        </h1>
        <p className="mt-1 text-sm text-zinc-600">
          Embed the changelog widget into{' '}
          <span className="font-medium text-zinc-900">{workspace.name}</span>{' '}
          with a single script tag.
        </p>
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-950">
            <Code2 className="h-4 w-4 text-indigo-600" />
            Embed Script
          </div>

          <button
            type="button"
            onClick={handleCopySnippet}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-indigo-500"
          >
            {copiedSnippet ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Copied snippet
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy snippet
              </>
            )}
          </button>
        </div>

        <p className="mt-2 text-sm text-zinc-600">
          Paste this snippet before the closing{' '}
          <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-800">
            &lt;/body&gt;
          </code>{' '}
          tag of your web application.
        </p>

        <pre className="mt-4 overflow-x-auto rounded-xl border border-zinc-200 bg-zinc-950 p-4 font-mono text-xs leading-relaxed text-zinc-100">
          <code>{scriptSnippet}</code>
        </pre>

        <div className="mt-5 flex flex-col justify-between gap-3 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2 text-xs text-zinc-600">
            <KeyRound className="h-3.5 w-3.5 text-indigo-600" />
            <span>Workspace Public Key:</span>
            <code className="font-mono font-medium text-zinc-900">
              {workspace.public_key}
            </code>
          </div>
          <div className="flex items-center gap-2">
            <CopyKeyButton value={workspace.public_key} />
            <Link
              href={`/demo?key=${encodeURIComponent(workspace.public_key)}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 transition hover:bg-indigo-100"
            >
              Open Live Demo
              <ExternalLink className="h-3 w-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
