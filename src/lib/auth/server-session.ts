import { cookies } from 'next/headers';
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  signSessionToken,
  verifySessionToken,
  type SessionPayload,
} from '@/lib/auth/session';
import { findUserById } from '@/lib/db/local-db';

export async function setSessionCookie(user: SessionPayload): Promise<void> {
  const token = await signSessionToken(user);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
    secure: Boolean(
      process.env.VERCEL ||
        process.env.NEXT_PUBLIC_APP_URL?.startsWith('https://')
    ),
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const session = await verifySessionToken(token);
  if (!session) return null;

  const dbUser = await findUserById(session.userId);
  if (!dbUser) return null;

  return {
    userId: dbUser.id,
    email: dbUser.email,
  };
}
