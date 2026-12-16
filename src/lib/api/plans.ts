import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { publicApi, request } from './client';
import type { Plan } from './types';

export async function getPlans(): Promise<Plan[]> {
  'use cache';
  cacheLife('hours');
  cacheTag('plans');
  const { data } = await request(publicApi.GET('/v1/plans'));
  return data;
}

export async function getActivePlans(): Promise<Plan[]> {
  const plans = await getPlans();
  return plans.filter((plan) => plan.active).sort((a, b) => a.priceCents - b.priceCents);
}

export async function getPlan(id: string): Promise<Plan | undefined> {
  const plans = await getPlans();
  return plans.find((plan) => plan.id === id);
}
