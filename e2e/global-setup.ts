import { api, API_URL } from './api';

export default async function globalSetup() {
  try {
    await api('/v1/dev/reset', { method: 'POST' });
  } catch (error) {
    throw new Error(`renova-api must be running at ${API_URL} for e2e tests.`, { cause: error });
  }
}
