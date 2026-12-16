import 'server-only';
import { cacheLife } from 'next/cache';
import { api, request } from './client';
import type { Subscription } from './types';

export const TRIAL_DAYS = 14;

export function getSubscription(id: string): Promise<Subscription> {
  return request(api.GET('/v1/subscriptions/{id}', { params: { path: { id } } }));
}

export async function getCurrentSubscription(
  customerId: string,
): Promise<Subscription | undefined> {
  const { data } = await request(
    api.GET('/v1/subscriptions', { params: { query: { customerId, page: 1, pageSize: 100 } } }),
  );
  const newestFirst = [...data].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  return newestFirst.find((item) => item.status !== 'canceled') ?? newestFirst[0];
}

export function createSubscription(customerId: string, planId: string): Promise<Subscription> {
  return request(
    api.POST('/v1/subscriptions', { body: { customerId, planId, trialDays: TRIAL_DAYS } }),
  );
}

export function changePlan(id: string, planId: string): Promise<Subscription> {
  return request(
    api.POST('/v1/subscriptions/{id}/change-plan', {
      params: { path: { id } },
      body: { planId },
    }),
  );
}

export function cancelSubscription(id: string, reason?: string): Promise<Subscription> {
  return request(
    api.POST('/v1/subscriptions/{id}/cancel', {
      params: { path: { id } },
      body: reason ? { reason } : {},
    }),
  );
}

export async function getDemoEmail(): Promise<string | undefined> {
  'use cache';
  cacheLife('hours');
  const { data } = await request(
    api.GET('/v1/subscriptions', { params: { query: { status: 'active', page: 1, pageSize: 1 } } }),
  );
  return data[0]?.customer.email;
}
