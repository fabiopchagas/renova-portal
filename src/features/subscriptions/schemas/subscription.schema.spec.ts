import { describe, expect, it } from 'vitest';
import { cancelSchema, changePlanSchema } from './subscription.schema';

describe('changePlanSchema', () => {
  it('requires a plan', () => {
    const result = changePlanSchema.safeParse({ subscriptionId: 'sub_1', planId: '' });

    expect(result.error?.issues[0].message).toBe('Escolha um plano.');
  });
});

describe('cancelSchema', () => {
  it.each([
    ['', undefined],
    ['Encerrou o negócio', 'Encerrou o negócio'],
  ])('reads the reason %j as %j', (reason, expected) => {
    const result = cancelSchema.parse({ subscriptionId: 'sub_1', reason });

    expect(result.reason).toBe(expected);
  });

  it('rejects free text', () => {
    const result = cancelSchema.safeParse({ subscriptionId: 'sub_1', reason: '<script>' });

    expect(result.error?.issues[0].message).toBe('Escolha um motivo da lista.');
  });
});
