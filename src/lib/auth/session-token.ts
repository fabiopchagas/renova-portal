export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

export interface Session {
  customerId: string;
  expiresAt: number;
}

const encoder = new TextEncoder();

function toBase64Url(bytes: ArrayBuffer): string {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> | null {
  try {
    const binary = atob(value.replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
  } catch {
    return null;
  }
}

function importKey(secret: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify'],
  );
}

export async function signSession(
  customerId: string,
  secret: string,
  now = Date.now(),
): Promise<string> {
  const expiresAt = Math.floor(now / 1000) + SESSION_MAX_AGE_SECONDS;
  const payload = `${customerId}.${expiresAt}`;
  const signature = await crypto.subtle.sign(
    'HMAC',
    await importKey(secret),
    encoder.encode(payload),
  );
  return `${payload}.${toBase64Url(signature)}`;
}

export async function verifySessionToken(
  token: string | undefined,
  secret: string,
  now = Date.now(),
): Promise<Session | null> {
  const parts = token?.split('.');
  if (parts?.length !== 3) return null;

  const [customerId, rawExpiresAt, rawSignature] = parts;
  const expiresAt = Number(rawExpiresAt);
  const signature = fromBase64Url(rawSignature);
  if (!customerId || !Number.isInteger(expiresAt) || !signature) return null;

  const valid = await crypto.subtle.verify(
    'HMAC',
    await importKey(secret),
    signature,
    encoder.encode(`${customerId}.${rawExpiresAt}`),
  );
  if (!valid || expiresAt * 1000 <= now) return null;

  return { customerId, expiresAt };
}
