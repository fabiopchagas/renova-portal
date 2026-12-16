import { describe, expect, it, vi } from 'vitest';
import { createPage, createSubscription as subscription } from '@/tests/factories';
import { api } from '@/tests/mocks/api-client';
import {
  cancelSubscription,
  changePlan,
  createSubscription,
  getCurrentSubscription,
  getDemoEmail,
  getSubscription,
} from './subscriptions';

vi.mock('./client', () => import('@/tests/mocks/api-client'));
vi.mock('next/cache', () => ({ cacheLife: vi.fn() }));

const older = subscription({ id: 'sub_old', startedAt: '2026-01-01T00:00:00.000Z' });
const newer = subscription({
  id: 'sub_new',
  startedAt: '2026-09-01T00:00:00.000Z',
  status: 'canceled',
});

describe('getCurrentSubscription', () => {
  it('prefers an open subscription to a newer canceled one', async () => {
    api.GET.mockResolvedValue({ data: createPage([newer, older]) });

    const current = await getCurrentSubscription('cus_me');

    expect(current?.id).toBe('sub_old');
  });

  it('falls back to the most recent one when all are canceled', async () => {
    const canceled = { ...older, status: 'canceled' as const };
    api.GET.mockResolvedValue({ data: createPage([canceled, newer]) });

    const current = await getCurrentSubscription('cus_me');

    expect(current?.id).toBe('sub_new');
  });
});

describe('subscription requests', () => {
  it('reads one subscription', async () => {
    api.GET.mockResolvedValue({ data: subscription() });

    const result = await getSubscription('sub_1');

    expect(result).toEqual(subscription());
  });

  it('starts with the trial (R13)', async () => {
    api.POST.mockResolvedValue({ data: subscription() });

    await createSubscription('cus_me', 'pln_pro');

    expect(api.POST).toHaveBeenCalledWith('/v1/subscriptions', {
      body: { customerId: 'cus_me', planId: 'pln_pro', trialDays: 14 },
    });
  });

  it('changes the plan (R18)', async () => {
    api.POST.mockResolvedValue({ data: subscription() });

    await changePlan('sub_1', 'pln_starter');

    expect(api.POST).toHaveBeenCalledWith('/v1/subscriptions/{id}/change-plan', {
      params: { path: { id: 'sub_1' } },
      body: { planId: 'pln_starter' },
    });
  });

  it.each([
    ['Encerrou o negócio', { reason: 'Encerrou o negócio' }],
    [undefined, {}],
  ])('cancels with the reason %j (R18)', async (reason, body) => {
    api.POST.mockResolvedValue({ data: subscription() });

    await cancelSubscription('sub_1', reason);

    expect(api.POST).toHaveBeenCalledWith('/v1/subscriptions/{id}/cancel', {
      params: { path: { id: 'sub_1' } },
      body,
    });
  });
});

describe('getDemoEmail (R12)', () => {
  it('suggests the e-mail of an active customer', async () => {
    api.GET.mockResolvedValue({ data: createPage([subscription()]) });

    const email = await getDemoEmail();

    expect(email).toBe('ana@example.com');
  });
});
