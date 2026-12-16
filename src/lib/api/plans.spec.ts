import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPlan } from '@/tests/factories';
import { publicApi } from '@/tests/mocks/api-client';
import { getActivePlans, getPlan } from './plans';

vi.mock('./client', () => import('@/tests/mocks/api-client'));
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

const starter = createPlan({ id: 'pln_starter', priceCents: 4_900 });
const pro = createPlan({ id: 'pln_pro', priceCents: 14_900 });
const legacy = createPlan({ id: 'pln_legacy', priceCents: 900, active: false });

beforeEach(() => {
  publicApi.GET.mockResolvedValue({ data: { data: [pro, legacy, starter] } });
});

describe('plans (R6, R32)', () => {
  it('lists only active plans, cheapest first', async () => {
    const plans = await getActivePlans();

    expect(plans).toEqual([starter, pro]);
  });

  it('finds a plan by id, even a retired one', async () => {
    const retired = await getPlan('pln_legacy');
    const unknown = await getPlan('pln_unknown');

    expect(retired).toEqual(legacy);
    expect(unknown).toBeUndefined();
  });
});
