import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createServiceToken } from './service-token';

const issuer = () => {
  let count = 0;
  return vi.fn(async () => ({ value: `t${++count}`, expiresInSeconds: 600 }));
};

beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

describe('createServiceToken (R28)', () => {
  it('reuses the token until shortly before it expires', async () => {
    const token = createServiceToken(issuer());

    expect(await token.get()).toBe('t1');
    vi.advanceTimersByTime(569_000);

    expect(await token.get()).toBe('t1');
    vi.advanceTimersByTime(1_000);

    expect(await token.get()).toBe('t2');
  });

  it('shares one request between simultaneous calls', async () => {
    const issue = issuer();
    const token = createServiceToken(issue);

    expect(await Promise.all([token.get(), token.get(), token.get()])).toEqual(['t1', 't1', 't1']);
    expect(issue).toHaveBeenCalledOnce();
  });

  it('tries again after a failure', async () => {
    const issue = issuer().mockRejectedValueOnce(new Error('offline'));
    const token = createServiceToken(issue);

    await expect(token.get()).rejects.toThrow('offline');
    await expect(token.get()).resolves.toBe('t1');
  });

  it('keeps the new token when a late call discards the old one', async () => {
    const token = createServiceToken(issuer());
    await token.get();
    token.discard('t1');

    expect(await token.get()).toBe('t2');
    token.discard('t1');

    expect(await token.get()).toBe('t2');
  });
});
