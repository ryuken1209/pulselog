'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { setSessionCookie } from '@/lib/auth/server-session';
import { createUser, findUserByEmail } from '@/lib/db/local-db';

export interface AuthActionResult {
  error: string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSafeNextPath(path?: string): string {
  if (!path || !path.startsWith('/') || path.startsWith('//')) {
    return '/dashboard';
  }
  return path;
}

export async function loginAction(input: {
  email: string;
  password: string;
  nextPath?: string;
}): Promise<AuthActionResult> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!EMAIL_RE.test(email) || !password) {
    return { error: 'Please enter a valid email and password.' };
  }

  const user = await findUserByEmail(email);
  if (!user) {
    return { error: 'Invalid email or password.' };
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return { error: 'Invalid email or password.' };
  }

  await setSessionCookie({ userId: user.id, email: user.email });
  redirect(getSafeNextPath(input.nextPath));
}

export async function signupAction(input: {
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (!EMAIL_RE.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }

  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return { error: 'An account with this email already exists.' };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await createUser(email, passwordHash);

  await setSessionCookie({ userId: user.id, email: user.email });
  redirect('/dashboard');
}
