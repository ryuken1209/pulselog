import Link from 'next/link';
import { cookies } from 'next/headers';
import {
  Activity,
  ArrowLeft,
  BarChart3,
  CheckCircle2,
  KeyRound,
  Layers,
  Sparkles,
} from 'lucide-react';
import { WidgetEmbed } from '@/components/demo/widget-embed';
import { getSessionUser } from '@/lib/auth/server-session';
import { ACTIVE_WORKSPACE_COOKIE } from '@/lib/dashboard/workspace';
import { getWorkspacesByOwner } from '@/lib/db/local-db';

export const dynamic = 'force-dynamic';

interface DemoPageProps {
  searchParams: Promise<{ key?: string; position?: string }>;
}

export default async function DemoPage({ searchParams }: DemoPageProps) {
  const { key: queryKey, position: queryPosition } = await searchParams;
  const trimmedQueryKey = queryKey?.trim() || '';
  const position =
    queryPosition === 'bottom-left' ? 'bottom-left' : 'bottom-right';

  let workspaceName: string | null = null;
  let activeKey = trimmedQueryKey;
  let isAuthenticated = false;

  const session = await getSessionUser();
  if (session) {
    isAuthenticated = true;
    const workspaces = await getWorkspacesByOwner(session.userId);
    if (workspaces.length > 0 && !activeKey) {
      const cookieStore = await cookies();
      const preferredId = cookieStore.get(ACTIVE_WORKSPACE_COOKIE)?.value;
      const selected =
        workspaces.find((w) => w.id === preferredId) ?? workspaces[0];
      activeKey = selected.public_key;
      workspaceName = selected.name;
    }
  } else if (!activeKey) {
    // Default to the seeded demo workspace key so unauthenticated /demo visitors
    // immediately see a working widget out of the box.
    activeKey = 'pub_AcmeDemo2026Key1';
    workspaceName = 'Acme Cloud';
  }

  const alternatePosition =
    position === 'bottom-right' ? 'bottom-left' : 'bottom-right';

  return (
    <div className="min-h-screen bg-zinc-50 text-zinc-950">
      {/* Live Widget Script Embed */}
      {activeKey && <WidgetEmbed publicKey={activeKey} position={position} />}

      {/* Demo Controls Banner */}
      <div className="border-b border-indigo-200 bg-indigo-50/80 px-4 py-2.5 text-xs text-indigo-950">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href={isAuthenticated ? '/dashboard' : '/'}
              className="inline-flex items-center gap-1 rounded-md bg-white px-2.5 py-1 font-medium text-zinc-700 shadow-2xs ring-1 ring-zinc-200 transition hover:bg-zinc-50"
            >
              <ArrowLeft className="h-3 w-3" />
              {isAuthenticated ? 'Back to Dashboard' : 'Home'}
            </Link>

            <span className="font-medium">
              Live Widget Demo
              {workspaceName ? ` — ${workspaceName}` : ''}
            </span>

            {activeKey ? (
              <code className="rounded bg-white px-2 py-0.5 font-mono text-[11px] text-indigo-700 ring-1 ring-indigo-200">
                data-key=&quot;{activeKey}&quot;
              </code>
            ) : (
              <span className="text-amber-700">
                No workspace key detected — enter one below or sign in.
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeKey && (
              <Link
                href={`/demo?key=${encodeURIComponent(activeKey)}&position=${alternatePosition}`}
                className="rounded-md bg-white px-2.5 py-1 font-medium text-indigo-700 ring-1 ring-indigo-200 transition hover:bg-indigo-100/60"
              >
                Switch corner: {alternatePosition}
              </Link>
            )}

            <form
              action="/demo"
              method="get"
              className="flex items-center gap-1.5"
            >
              <input type="hidden" name="position" value={position} />
              <input
                type="text"
                name="key"
                defaultValue={trimmedQueryKey}
                placeholder="pub_..."
                aria-label="Test with public key"
                className="w-40 rounded-md border border-indigo-200 bg-white px-2 py-1 font-mono text-[11px] text-zinc-900 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-indigo-600 px-2.5 py-1 font-medium text-white transition hover:bg-indigo-500"
              >
                Load key
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Mock Host SaaS Navigation */}
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold text-white">
              A
            </span>
            <span>Acme Metrics</span>
            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[11px] font-medium text-zinc-500">
              Mock Host App
            </span>
          </div>

          <div className="hidden items-center gap-6 text-sm text-zinc-600 sm:flex">
            <span>Overview</span>
            <span>Reports</span>
            <span>Integrations</span>
            <span>Billing</span>
          </div>
        </div>
      </header>

      {/* Mock SaaS Landing / App Body */}
      <main className="mx-auto max-w-6xl px-6 py-14">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700">
            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
            Host application sandbox
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl">
            See your changelog widget running inside a real product UI.
          </h1>
          <p className="mt-3 text-base leading-relaxed text-zinc-600">
            Look at the{' '}
            <span className="font-medium text-zinc-900">
              {position.replace('-', ' ')}
            </span>{' '}
            corner of this page. Your embedded{' '}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-800">
              /widget.js
            </code>{' '}
            script runs inside an isolated Shadow DOM, tracks unread posts via{' '}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-800">
              localStorage
            </code>
            , and sends live emoji reactions to{' '}
            <code className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-xs text-zinc-800">
              /api/v1/react
            </code>
            .
          </p>
        </div>

        {!activeKey && (
          <div className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6">
            <div className="flex items-start gap-3">
              <KeyRound className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
              <div>
                <h2 className="text-sm font-semibold text-amber-950">
                  No workspace public key loaded yet
                </h2>
                <p className="mt-1 text-sm text-amber-800">
                  Sign in to load your active workspace automatically, or paste
                  a <code className="font-mono text-xs">pub_...</code> key in
                  the top bar (or visit{' '}
                  <code className="font-mono text-xs">
                    /demo?key=pub_your_key
                  </code>
                  ).
                </p>
                <div className="mt-4 flex flex-wrap gap-2.5">
                  <Link
                    href="/login"
                    className="rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
                  >
                    Sign in to Dashboard
                  </Link>
                  <Link
                    href="/signup"
                    className="rounded-lg border border-amber-300 bg-white px-3.5 py-2 text-xs font-medium text-amber-900 transition hover:bg-amber-100/50"
                  >
                    Create Account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mock SaaS Metrics Cards */}
        <div className="mt-10 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between text-sm text-zinc-500">
              <span>Monthly Active Users</span>
              <Activity className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight">24,890</p>
            <p className="mt-1 text-xs font-medium text-emerald-600">
              +14.2% vs last 30 days
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between text-sm text-zinc-500">
              <span>Events Tracked</span>
              <BarChart3 className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight">1.84M</p>
            <p className="mt-1 text-xs font-medium text-emerald-600">
              99.98% ingestion uptime
            </p>
          </div>

          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between text-sm text-zinc-500">
              <span>Active Workspaces</span>
              <Layers className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight">1,420</p>
            <p className="mt-1 text-xs text-zinc-500">
              Isolated multi-tenant shards
            </p>
          </div>
        </div>

        {/* Checklist for testing */}
        <div className="mt-8 rounded-2xl border border-zinc-200 bg-white p-6 shadow-xs">
          <h2 className="text-sm font-semibold text-zinc-950">
            What to verify on this page
          </h2>
          <ul className="mt-3 grid gap-2.5 text-sm text-zinc-600 sm:grid-cols-2">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              Launcher pill adopts your workspace brand color
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              Red unread dot appears until you open the drawer
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              Published posts render Markdown safely inside Shadow DOM
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              Emoji reactions persist across reloads via localStorage
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
