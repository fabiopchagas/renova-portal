import { afterEach, describe, expect, it, vi } from 'vitest';
import { clientAuthorization, DEV_CLIENT_SECRET, getClientSecret } from './config';

afterEach(() => vi.unstubAllEnvs());

describe('client secret (R31)', () => {
  it('has a default in development', () => {
    vi.stubEnv('OAUTH_CLIENT_SECRET', '');

    expect(getClientSecret()).toBe(DEV_CLIENT_SECRET);
  });

  it('is required in production', () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('OAUTH_CLIENT_SECRET', '');

    expect(() => getClientSecret()).toThrow('OAUTH_CLIENT_SECRET is required');
  });

  it('is form-encoded in the Basic header', () => {
    vi.stubEnv('OAUTH_CLIENT_SECRET', 'a+b/c=:d');
    const encoded = clientAuthorization().replace('Basic ', '');

    expect(Buffer.from(encoded, 'base64').toString()).toBe('renova-portal:a%2Bb%2Fc%3D%3Ad');
  });
});
