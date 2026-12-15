import Link from 'next/link';
import { ArrowRight, Sparkles } from 'lucide-react';
import { getSessionUser } from '@/lib/auth/server-session';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const session = await getSessionUser();
  const isAuthenticated = Boolean(session);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-zinc-200/80 bg-white/80 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold tracking-tight text-zinc-950"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              P
            </span>
            <span>PulseLog</span>
          </Link>

          <nav className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-zinc-800"
              >
                Dashboard
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500"
                >
                  Get started
                </Link>
              </>
            )}
          </nav>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
            <Sparkles className="h-3.5 w-3.5" />
            Multi-tenant Micro-Changelog SaaS
          </div>

          <h1 className="text-4xl font-semibold tracking-tight text-zinc-950 sm:text-5xl">
            Product updates your users actually notice.
          </h1>

          <p className="mt-5 text-base leading-relaxed text-zinc-600 sm:text-lg">
            Create a workspace for your app, publish concise release notes in
            Markdown, and embed a Shadow DOM widget with lightweight user
            reactions—all ready to run locally with zero setup.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={isAuthenticated ? '/dashboard' : '/signup'}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Create your workspace'}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/demo"
              className="inline-flex items-center rounded-lg border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              Live widget demo
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
