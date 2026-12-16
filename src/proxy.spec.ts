import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { getSessionSecret, SESSION_COOKIE } from '@/lib/auth/config';
import { signSession } from '@/lib/auth/session-token';
import { proxy } from './proxy';

const requestTo = (path: string, cookie?: string) =>
  new NextRequest(new URL(path, 'http://localhost:3001'), {
    headers: cookie ? { cookie: `${SESSION_COOKIE}=${cookie}` } : {},
  });

describe('proxy (R11)', () => {
  it('sends visitors without a session to the sign-in page, keeping the destination', async () => {
    const response = await proxy(requestTo('/account/invoices?page=2'));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'http://localhost:3001/sign-in?next=%2Faccount%2Finvoices%3Fpage%3D2',
    );
  });

  it('treats a tampered cookie as no session', async () => {
    const token = await signSession('cus_1', getSessionSecret());

    const response = await proxy(requestTo('/account', token.replace('cus_1', 'cus_2')));

    expect(response.headers.get('location')).toContain('/sign-in');
  });

  it('lets signed-in customers through', async () => {
    const token = await signSession('cus_1', getSessionSecret());

    const response = await proxy(requestTo('/account', token));

    expect(response.headers.get('location')).toBeNull();
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });
});
