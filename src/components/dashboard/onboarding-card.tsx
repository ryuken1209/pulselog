'use client';

import { useActionState } from 'react';
import { AlertCircle, Loader2, Rocket } from 'lucide-react';
import {
  createWorkspaceAction,
  type CreateWorkspaceState,
} from '@/app/dashboard/actions';

const initialState: CreateWorkspaceState = { error: null };

export function OnboardingCard() {
  const [state, formAction, isPending] = useActionState(
    createWorkspaceAction,
    initialState
  );

  return (
    <div className="mx-auto mt-12 max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        <Rocket className="h-5 w-5" />
      </div>

      <h1 className="mt-5 text-xl font-semibold tracking-tight text-zinc-950">
        Name your workspace
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-zinc-600">
        Enter your app or website name to create your first changelog workspace.
        A unique public key will be generated automatically.
      </p>

      {state.error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}

      <form action={formAction} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="workspace-name"
            className="block text-sm font-medium text-zinc-800"
          >
            App / Website Name
          </label>
          <input
            id="workspace-name"
            name="name"
            type="text"
            required
            minLength={2}
            maxLength={80}
            autoFocus
            placeholder="e.g. Acme Cloud"
            className="mt-1.5 block w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Create workspace
        </button>
      </form>
    </div>
  );
}
