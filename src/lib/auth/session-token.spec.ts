import { describe, expect, it } from 'vitest';
import { SESSION_MAX_AGE_SECONDS, signSession, verifySessionToken } from './session-token';

const SECRET = 'test-secret';
const NOW = Date.UTC(2026, 11, 5, 12);

describe('session token (R10)', () => {
  it('round-trips the customer id with a 7-day expiry', async () => {
    const token = await signSession('cus_0001', SECRET, NOW);

    await expect(verifySessionToken(token, SECRET, NOW)).resolves.toEqual({
      customerId: 'cus_0001',
      expiresAt: NOW / 1000 + SESSION_MAX_AGE_SECONDS,
    });
  });

  it('rejects a token whose customer id was changed', async () => {
    const token = await signSession('cus_0001', SECRET, NOW);
    const forged = token.replace('cus_0001', 'cus_0002');

    await expect(verifySessionToken(forged, SECRET, NOW)).resolves.toBeNull();
  });

  it('rejects a token whose expiry was extended', async () => {
    const token = await signSession('cus_0001', SECRET, NOW);
    const [id, expiresAt, signature] = token.split('.');
    const forged = [id, Number(expiresAt) + 1000, signature].join('.');

    await expect(verifySessionToken(forged, SECRET, NOW)).resolves.toBeNull();
  });

  it('rejects a token signed with another secret', async () => {
    const token = await signSession('cus_0001', 'other-secret', NOW);

    await expect(verifySessionToken(token, SECRET, NOW)).resolves.toBeNull();
  });

  it('rejects an expired token', async () => {
    const token = await signSession('cus_0001', SECRET, NOW);
    const later = NOW + SESSION_MAX_AGE_SECONDS * 1000;

    await expect(verifySessionToken(token, SECRET, later)).resolves.toBeNull();
  });

  it.each([undefined, '', 'abc', 'a.b', 'a.b.c.d', 'cus_1.notanumber.sig', 'cus_1.123.%%%'])(
    'rejects malformed token %j',
    async (token) => {
      await expect(verifySessionToken(token, SECRET, NOW)).resolves.toBeNull();
    },
  );
});
