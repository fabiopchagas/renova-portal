import 'server-only';

const EXPIRY_MARGIN_MS = 30_000;

export interface IssuedToken {
  value: string;
  expiresInSeconds: number;
}

export interface ServiceToken {
  get(): Promise<string>;
  discard(value: string): void;
}

export function createServiceToken(issue: () => Promise<IssuedToken>): ServiceToken {
  let current: { value: string; renewAt: number } | undefined;
  let pending: Promise<string> | undefined;

  async function renew(): Promise<string> {
    const { value, expiresInSeconds } = await issue();
    current = { value, renewAt: Date.now() + expiresInSeconds * 1000 - EXPIRY_MARGIN_MS };
    return value;
  }

  return {
    async get() {
      if (current && Date.now() < current.renewAt) return current.value;
      pending ??= renew().finally(() => {
        pending = undefined;
      });
      return pending;
    },

    discard(value) {
      if (current?.value === value) current = undefined;
    },
  };
}

export function createAuthorizedFetch(token: ServiceToken) {
  async function send(request: Request, value: string): Promise<Response> {
    request.headers.set('authorization', `Bearer ${value}`);
    return fetch(request);
  }

  return async (request: Request): Promise<Response> => {
    const retry = request.clone();
    const value = await token.get();
    const response = await send(request, value);
    if (response.status !== 401) return response;

    token.discard(value);
    return send(retry, await token.get());
  };
}
