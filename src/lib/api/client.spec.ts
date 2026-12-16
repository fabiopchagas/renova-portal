import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { request } from './client';
import { ApiError } from './errors';

vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

const response = (status: number) => new Response(null, { status });

describe('request', () => {
  it('returns the data of a successful call', async () => {
    await expect(
      request(Promise.resolve({ data: { id: 'x' }, response: response(200) })),
    ).resolves.toEqual({ id: 'x' });
  });

  it('throws ApiError with the API error body', async () => {
    const call = Promise.resolve({
      error: { error: { code: 'NOT_FOUND', message: 'Plan not found' } },
      response: response(404),
    });

    await expect(request(call)).rejects.toMatchObject({ status: 404, code: 'NOT_FOUND' });
  });

  it('turns fetch failures into a network ApiError', async () => {
    const error: unknown = await request(Promise.reject(new TypeError('fetch failed'))).catch(
      (e: unknown) => e,
    );

    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).code).toBe('NETWORK_ERROR');
  });
});

describe('service authentication', () => {
  let calls: { path: string; method: string; authorization: string | null; body: string }[];
  let valid: Set<string>;
  let tokenStatus: number;

  const callsTo = (path: string) => calls.filter((call) => call.path === path);

  async function fakeApi(request: Request): Promise<Response> {
    const { pathname: path } = new URL(request.url);
    const authorization = request.headers.get('authorization');
    calls.push({ path, method: request.method, authorization, body: await request.text() });

    if (path === '/v1/oauth/token') {
      if (tokenStatus !== 200) {
        return Response.json({ error: 'invalid_client' }, { status: tokenStatus });
      }
      const token = `t${callsTo(path).length}`;
      valid.add(token);
      return Response.json({ access_token: token, expires_in: 600 });
    }
    if (path !== '/v1/plans' && !valid.has(authorization?.replace('Bearer ', '') ?? '')) {
      return Response.json({ error: { code: 'UNAUTHORIZED', message: '' } }, { status: 401 });
    }
    return Response.json({ id: 'cus_1', data: [] });
  }

  async function loadClient() {
    vi.resetModules();
    return import('./client');
  }

  beforeEach(() => {
    calls = [];
    valid = new Set();
    tokenStatus = 200;
    vi.stubGlobal('fetch', vi.fn(fakeApi));
  });
  afterEach(() => vi.unstubAllGlobals());

  const params = { path: { id: 'cus_1' } };

  it('identifies the portal and sends the token (R27)', async () => {
    const { api, request } = await loadClient();
    await request(api.GET('/v1/customers/{id}', { params }));

    expect(calls).toMatchObject([
      {
        path: '/v1/oauth/token',
        authorization: expect.stringMatching(/^Basic /),
        body: 'grant_type=client_credentials',
      },
      { path: '/v1/customers/cus_1', authorization: 'Bearer t1' },
    ]);
  });

  it('asks for one token for simultaneous calls (R28)', async () => {
    const { api, request } = await loadClient();
    const call = () => request(api.GET('/v1/customers/{id}', { params }));
    await Promise.all([call(), call(), call()]);

    expect(callsTo('/v1/oauth/token')).toHaveLength(1);
  });

  it('repeats a write, body included, when the API forgot the token (R29)', async () => {
    const { api, request } = await loadClient();
    await request(api.GET('/v1/customers/{id}', { params }));
    valid.clear();

    const body = { name: 'Ana', email: 'ana@example.com' };
    await request(api.POST('/v1/customers', { body }));

    expect(callsTo('/v1/customers')).toEqual([
      expect.objectContaining({ authorization: 'Bearer t1', body: JSON.stringify(body) }),
      expect.objectContaining({ authorization: 'Bearer t2', body: JSON.stringify(body) }),
    ]);
  });

  it('repeats the call only once (R29)', async () => {
    const { api, request } = await loadClient();
    valid.add = () => valid;

    await expect(request(api.GET('/v1/customers/{id}', { params }))).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
    });
    expect(callsTo('/v1/customers/cus_1')).toHaveLength(2);
  });

  it('reports refused credentials without logging them (R30)', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    tokenStatus = 401;
    const { api, request } = await loadClient();

    await expect(request(api.GET('/v1/customers/{id}', { params }))).rejects.toMatchObject({
      name: 'ApiError',
      status: 401,
      code: 'INTERNAL_ERROR',
    });
    expect(callsTo('/v1/customers/cus_1')).toHaveLength(0);
    expect(log.mock.calls).toEqual([['[api] Could not get the service token: status 401']]);
  });

  it('reads plans without a token (R32)', async () => {
    vi.resetModules();
    const { getPlans } = await import('./plans');
    await getPlans();

    expect(calls).toMatchObject([{ path: '/v1/plans', authorization: null }]);
  });
});
