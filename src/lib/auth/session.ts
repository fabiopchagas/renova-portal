import 'server-only';
import { io } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { getSessionSecret, SESSION_COOKIE } from './config';
import {
  SESSION_MAX_AGE_SECONDS,
  signSession,
  verifySessionToken,
  type Session,
} from './session-token';

export async function createSession(customerId: string): Promise<void> {
  const token = await signSession(customerId, getSessionSecret());
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export async function deleteSession(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}

export const getSession = cache(async (): Promise<Session | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  await io();
  return verifySessionToken(token, getSessionSecret(), Date.now());
});

export async function verifySession(): Promise<Session> {
  const session = await getSession();
  if (!session) redirect('/sign-in');
  return session;
}
