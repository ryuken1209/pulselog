'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Code2, Compass, FileText, LogOut, Palette } from 'lucide-react';
import { signOutAction } from '@/app/dashboard/actions';
import {
  ProductTour,
  START_TOUR_EVENT,
  TOUR_REPLAY_SESSION_KEY,
} from '@/components/dashboard/product-tour';
import { WorkspaceSwitcher } from '@/components/dashboard/workspace-switcher';
import type { DashboardWorkspace } from '@/lib/dashboard/types';

interface DashboardShellProps {
  workspaces: DashboardWorkspace[];
  activeWorkspace: DashboardWorkspace;
  userEmail: string;
  children: ReactNode;
}

const NAV_ITEMS = [
  {
    href: '/dashboard',
    label: 'Posts',
    icon: FileText,
    exact: true,
    tourId: 'nav-posts',
  },
  {
    href: '/dashboard/appearance',
    label: 'Widget Appearance',
    icon: Palette,
    exact: false,
    tourId: 'nav-appearance',
  },
  {
    href: '/dashboard/install',
    label: 'Install Snippet',
    icon: Code2,
    exact: false,
    tourId: 'nav-install',
  },
] as const;

export function DashboardShell({
  workspaces,
  activeWorkspace,
  userEmail,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();

  function isActiveRoute(href: string, exact: boolean) {
    if (exact) return pathname === href;
    return pathname.startsWith(href);
  }

  function handleTakeTour() {
    if (pathname === '/dashboard') {
      window.dispatchEvent(new CustomEvent(START_TOUR_EVENT));
      return;
    }

    try {
      window.sessionStorage.setItem(TOUR_REPLAY_SESSION_KEY, '1');
    } catch {
      // Ignore storage errors in restricted browsing contexts.
    }
    router.push('/dashboard');
  }

  return (
    <div className="flex min-h-screen bg-zinc-50">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-zinc-200 bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-zinc-100 px-5">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 font-semibold tracking-tight text-zinc-950"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
              P
            </span>
            <span>PulseLog</span>
          </Link>
        </div>

        <div className="border-b border-zinc-100 p-4">
          <p className="mb-2 px-1 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
            Active workspace
          </p>
          <div data-tour="workspace-switcher">
            <WorkspaceSwitcher
              workspaces={workspaces}
              activeWorkspace={activeWorkspace}
            />
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Dashboard sections">
          {NAV_ITEMS.map(({ href, label, icon: Icon, exact, tourId }) => {
            const active = isActiveRoute(href, exact);
            return (
              <Link
                key={href}
                href={href}
                data-tour={tourId}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                  active
                    ? 'bg-indigo-50 text-indigo-700'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                }`}
              >
                <Icon
                  className={`h-4 w-4 ${
                    active ? 'text-indigo-600' : 'text-zinc-400'
                  }`}
                />
                {label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-zinc-100 p-4">
          <div className="mb-3 truncate px-1 text-xs text-zinc-500">
            {userEmail}
          </div>
          <form action={signOutAction}>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
            >
              <LogOut className="h-3.5 w-3.5 text-zinc-500" />
              Sign out
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="border-b border-zinc-200 bg-white">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/dashboard"
                className="flex items-center gap-2 font-semibold tracking-tight text-zinc-950 lg:hidden"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                  P
                </span>
              </Link>

              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="hidden h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/10 lg:inline-block"
                  style={{ backgroundColor: activeWorkspace.brand_color }}
                />
                <span className="truncate text-sm font-semibold text-zinc-900">
                  {activeWorkspace.name}
                </span>
                <span className="hidden rounded-md bg-zinc-100 px-2 py-0.5 font-mono text-[11px] text-zinc-500 sm:inline-block">
                  {activeWorkspace.public_key}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleTakeTour}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-950"
              >
                <Compass className="h-3.5 w-3.5 text-indigo-600" />
                <span>Take Tour</span>
              </button>

              <div data-tour="workspace-switcher" className="w-44 lg:hidden">
                <WorkspaceSwitcher
                  workspaces={workspaces}
                  activeWorkspace={activeWorkspace}
                />
              </div>

              <span className="hidden text-sm text-zinc-500 sm:inline lg:hidden">
                {userEmail}
              </span>

              <form action={signOutAction} className="lg:hidden">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
                  aria-label="Sign out"
                >
                  <LogOut className="h-3.5 w-3.5 text-zinc-500" />
                  <span className="hidden sm:inline">Sign out</span>
                </button>
              </form>
            </div>
          </div>

          {/* Mobile / Tablet Section Nav */}
          <nav
            className="flex gap-1 overflow-x-auto border-t border-zinc-100 px-4 py-2 lg:hidden"
            aria-label="Mobile dashboard sections"
          >
            {NAV_ITEMS.map(({ href, label, icon: Icon, exact, tourId }) => {
              const active = isActiveRoute(href, exact);
              return (
                <Link
                  key={href}
                  href={href}
                  data-tour={tourId}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </Link>
              );
            })}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
      <ProductTour />
    </div>
  );
}
