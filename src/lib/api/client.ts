import 'server-only';
import createClient from 'openapi-fetch';
import { API_URL, clientAuthorization } from './config';
import { ApiError, isApiError } from './errors';
import type { paths } from './schema';
import { createAuthorizedFetch, createServiceToken, type IssuedToken } from './service-token';

const TOKEN_TIMEOUT_MS = 10_000;

export const publicApi = createClient<paths>({ baseUrl: API_URL });

export const api = createClient<paths>({
  baseUrl: API_URL,
  fetch: createAuthorizedFetch(createServiceToken(issueToken)),
});

interface FetchResult<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

export async function request<T>(call: Promise<FetchResult<T>>): Promise<T> {
  let result: FetchResult<T>;
  try {
    result = await call;
  } catch (error) {
    throw isApiError(error) ? error : ApiError.network();
  }
  if (result.error !== undefined || !result.response.ok) {
    throw ApiError.fromResponse(result.response.status, result.error);
  }
  return result.data as T;
}

async function issueToken(): Promise<IssuedToken> {
  try {
    const token = await request(
      publicApi.POST('/v1/oauth/token', {
        headers: {
          authorization: clientAuthorization(),
          'content-type': 'application/x-www-form-urlencoded',
        },
        body: { grant_type: 'client_credentials' },
        cache: 'no-store',
        signal: AbortSignal.timeout(TOKEN_TIMEOUT_MS),
      }),
    );
    return { value: token.access_token, expiresInSeconds: token.expires_in };
  } catch (error) {
    const status = isApiError(error) && error.status ? `status ${error.status}` : 'no response';
    console.error(`[api] Could not get the service token: ${status}`);
    throw error;
  }
}
