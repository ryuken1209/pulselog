import type { ReactNode } from 'react';
import Link from 'next/link';
import { LogOut } from 'lucide-react';
import { signOutAction } from '@/app/dashboard/actions';
import { DashboardShell } from '@/components/dashboard/dashboard-shell';
import { OnboardingCard } from '@/components/dashboard/onboarding-card';
import { getDashboardContext } from '@/lib/dashboard/workspace';

export const dynamic = 'force-dynamic';

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const { workspaces, activeWorkspace, userEmail, error } =
    await getDashboardContext();

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 p-6">
        <div className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Failed to load workspaces: {error}
        </div>
      </div>
    );
  }

  if (!activeWorkspace) {
    return (
      <div className="min-h-screen bg-zinc-50">
        <header className="border-b border-zinc-200 bg-white">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
            <Link
              href="/dashboard"
              className="flex items-center gap-2 font-semibold tracking-tight text-zinc-950"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-xs font-bold text-white">
                P
              </span>
              <span>PulseLog</span>
            </Link>

            <div className="flex items-center gap-4">
              <span className="hidden text-sm text-zinc-500 sm:inline">
                {userEmail}
              </span>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 transition hover:bg-zinc-50"
                >
                  <LogOut className="h-3.5 w-3.5 text-zinc-500" />
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-5xl px-6 py-10">
          <OnboardingCard />
        </main>
      </div>
    );
  }

  return (
    <DashboardShell
      workspaces={workspaces}
      activeWorkspace={activeWorkspace}
      userEmail={userEmail}
    >
      {children}
    </DashboardShell>
  );
}
