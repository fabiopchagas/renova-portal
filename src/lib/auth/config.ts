export const SESSION_COOKIE = 'renova-session';

const DEV_SECRET = 'renova-portal-dev-secret-do-not-use-in-production';

export function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('SESSION_SECRET is required in production.');
  }
  return DEV_SECRET;
}

export function safeNextPath(value: unknown, fallback = '/account'): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) {
    return fallback;
  }
  if (value.includes('\\')) return fallback;
  return value;
}
