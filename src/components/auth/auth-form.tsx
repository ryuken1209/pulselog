'use client';

import { useState, useTransition, type FormEvent } from 'react';
import Link from 'next/link';
import { AlertCircle, Loader2, Sparkles } from 'lucide-react';
import { loginAction, signupAction } from '@/lib/auth/actions';

interface AuthFormProps {
  mode: 'login' | 'signup';
  nextPath?: string;
}

export function AuthForm({ mode, nextPath }: AuthFormProps) {
  const isSignup = mode === 'signup';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleFillDemo() {
    setError(null);
    setEmail('demo@pulselog.dev');
    setPassword('password123');
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = isSignup
        ? await signupAction({ email, password })
        : await loginAction({ email, password, nextPath });

      if (result?.error) {
        setError(result.error);
      }
    });
  }

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-xs">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-950">
          {isSignup ? 'Create your account' : 'Sign in to PulseLog'}
        </h1>
        <p className="mt-1.5 text-sm text-zinc-600">
          {isSignup
            ? 'Start shipping product updates in minutes.'
            : 'Enter your email and password to continue.'}
        </p>
      </div>

      {!isSignup && (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50/70 px-3.5 py-2.5">
          <div className="min-w-0 text-xs text-indigo-950">
            <p className="font-medium">Try the local demo workspace</p>
            <p className="truncate font-mono text-[11px] text-indigo-700">
              demo@pulselog.dev / password123
            </p>
          </div>
          <button
            type="button"
            onClick={handleFillDemo}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 py-1.5 text-xs font-medium text-indigo-700 shadow-2xs ring-1 ring-indigo-200 transition hover:bg-indigo-100/60"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Fill Demo Account
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mt-5 flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-zinc-800"
          >
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="mt-1.5 block w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-sm font-medium text-zinc-800"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="mt-1.5 block w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-950 placeholder:text-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
          {isSignup && (
            <p className="mt-1.5 text-xs text-zinc-500">
              Minimum 6 characters.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isSignup ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-zinc-600">
        {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
        <Link
          href={isSignup ? '/login' : '/signup'}
          className="font-medium text-indigo-600 hover:text-indigo-500"
        >
          {isSignup ? 'Sign in' : 'Sign up'}
        </Link>
      </p>
    </div>
  );
}
