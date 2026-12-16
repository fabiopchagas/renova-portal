import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getSessionSecret, SESSION_COOKIE } from './config';
import { createSession, deleteSession, getSession, verifySession } from './session';
import { SESSION_MAX_AGE_SECONDS, signSession } from './session-token';

const jar = vi.hoisted(() => ({ get: vi.fn(), set: vi.fn(), delete: vi.fn() }));

vi.mock('next/headers', () => ({ cookies: async () => jar }));
vi.mock('next/cache', () => ({ io: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT ${url}`);
  }),
}));

beforeEach(() => {
  jar.get.mockReset();
  jar.set.mockReset();
  jar.delete.mockReset();
});

describe('session (R10, R11)', () => {
  it('keeps the session in a signed httpOnly cookie for 7 days', async () => {
    await createSession('cus_me');

    expect(jar.set).toHaveBeenCalledWith(
      SESSION_COOKIE,
      expect.stringMatching(/^cus_me\./),
      expect.objectContaining({ httpOnly: true, sameSite: 'lax', maxAge: SESSION_MAX_AGE_SECONDS }),
    );
  });

  it('reads the customer from a valid cookie', async () => {
    jar.get.mockReturnValue({ value: await signSession('cus_me', getSessionSecret()) });

    const session = await verifySession();

    expect(session.customerId).toBe('cus_me');
  });

  it('has no session without a cookie', async () => {
    const session = await getSession();

    expect(session).toBeNull();
  });

  it('sends a forged cookie to the sign-in page', async () => {
    jar.get.mockReturnValue({ value: 'cus_me.9999999999.forged' });

    const verification = verifySession();

    await expect(verification).rejects.toThrow('REDIRECT /sign-in');
  });

  it('removes the cookie when signing out', async () => {
    await deleteSession();

    expect(jar.delete).toHaveBeenCalledWith(SESSION_COOKIE);
  });
});
