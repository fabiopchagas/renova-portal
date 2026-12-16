import { API_URL, clientAuthorization } from '../src/lib/api/config';

export { API_URL };

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, init);
  if (!response.ok) throw new Error(`${init?.method ?? 'GET'} ${path} → ${response.status}`);
  return (response.status === 204 ? undefined : await response.json()) as T;
}

async function serviceToken(): Promise<string> {
  const { access_token: token } = await api<{ access_token: string }>('/v1/oauth/token', {
    method: 'POST',
    headers: { authorization: clientAuthorization() },
    body: new URLSearchParams({ grant_type: 'client_credentials' }),
  });
  return token;
}

interface SubscriptionSummary {
  id: string;
  customer: { email: string };
}

export async function emailWithSubscription(status: 'active' | 'past_due'): Promise<string> {
  const { data } = await api<{ data: SubscriptionSummary[] }>(
    `/v1/subscriptions?status=${status}&page=1&pageSize=1`,
    { headers: { authorization: `Bearer ${await serviceToken()}` } },
  );
  if (!data[0]) throw new Error(`No ${status} subscription in the seed data.`);
  return data[0].customer.email;
}
