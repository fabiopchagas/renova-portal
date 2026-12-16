export const API_URL = process.env.API_URL ?? 'http://localhost:3333';

export const CLIENT_ID = 'renova-portal';

export const DEV_CLIENT_SECRET = 'renova-portal-dev-secret-do-not-use-in-production';

export function getClientSecret(): string {
  const secret = process.env.OAUTH_CLIENT_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('OAUTH_CLIENT_SECRET is required in production.');
  }
  return DEV_CLIENT_SECRET;
}

export function clientAuthorization(): string {
  const credentials = [CLIENT_ID, getClientSecret()].map(encodeURIComponent).join(':');
  return `Basic ${Buffer.from(credentials).toString('base64')}`;
}
