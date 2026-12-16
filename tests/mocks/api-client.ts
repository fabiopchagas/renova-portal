import { vi } from 'vitest';

export const api = { GET: vi.fn(), POST: vi.fn() };
export const publicApi = { GET: vi.fn() };

export const request = async <T>(call: Promise<{ data: T }>) => (await call).data;
