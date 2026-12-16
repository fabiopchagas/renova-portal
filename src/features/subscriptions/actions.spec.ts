import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as customers from '@/lib/api/customers';
import { ApiError } from '@/lib/api/errors';
import * as plans from '@/lib/api/plans';
import * as subscriptions from '@/lib/api/subscriptions';
import type { Subscription } from '@/lib/api/types';
import * as session from '@/lib/auth/session';
import { idleState } from '@/lib/form-state';
import { createCustomer, createPlan as plan, createSubscription } from '@/tests/factories';
import { createFormData as form } from '@/tests/helpers/form-data';
import { cancelSubscription, changePlan, signUp, subscribe } from './actions';

vi.mock('@/lib/api/customers');
vi.mock('@/lib/api/plans');
vi.mock('@/lib/api/subscriptions');
vi.mock('@/lib/auth/session');
vi.mock('next/cache', () => ({ refresh: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT ${url}`);
  }),
}));

const subscription = (overrides: Partial<Subscription> = {}) =>
  createSubscription({ planId: 'pln_starter', ...overrides });

beforeEach(() => {
  vi.mocked(plans.getPlan).mockImplementation(async (id) =>
    id === 'pln_legacy' ? plan({ id, active: false }) : plan({ id, name: id }),
  );
  vi.mocked(session.verifySession).mockResolvedValue({ customerId: 'cus_me', expiresAt: 0 });
});

describe('signUp (R13, R14)', () => {
  const valid = { name: 'Ana Silva', email: 'Ana@Example.com', company: '' };

  it('returns field errors and keeps the values when the form is invalid', async () => {
    const state = await signUp(idleState, form({ planId: 'pln_pro', ...valid, email: 'x' }));

    expect(state).toMatchObject({
      status: 'error',
      fieldErrors: { email: 'Informe um e-mail válido.' },
      values: { email: 'x', name: 'Ana Silva' },
    });
    expect(customers.createCustomer).not.toHaveBeenCalled();
  });

  it('flags an e-mail that is already registered', async () => {
    vi.mocked(customers.createCustomer).mockRejectedValue(
      new ApiError(409, 'CONFLICT', 'Email already in use', { email: 'Email already in use' }),
    );

    const state = await signUp(idleState, form({ planId: 'pln_pro', ...valid }));

    expect(state).toMatchObject({
      code: 'EMAIL_TAKEN',
      fieldErrors: { email: 'Já existe uma conta com este e-mail.' },
    });
    expect(session.createSession).not.toHaveBeenCalled();
  });

  it('refuses plans that are no longer available', async () => {
    const state = await signUp(idleState, form({ planId: 'pln_legacy', ...valid }));

    expect(state.message).toBe('Este plano não está mais disponível.');
  });

  it('creates the customer and a trial subscription, signs in and goes to the account', async () => {
    vi.mocked(customers.createCustomer).mockResolvedValue(createCustomer({ id: 'cus_new' }));

    await expect(signUp(idleState, form({ planId: 'pln_pro', ...valid }))).rejects.toThrow(
      'REDIRECT /account',
    );
    expect(customers.createCustomer).toHaveBeenCalledWith({
      name: 'Ana Silva',
      email: 'ana@example.com',
      company: null,
    });
    expect(session.createSession).toHaveBeenCalledWith('cus_new');
    expect(subscriptions.createSubscription).toHaveBeenCalledWith('cus_new', 'pln_pro');
  });
});

describe('subscribe (R15)', () => {
  it('blocks a second open subscription', async () => {
    vi.mocked(subscriptions.getCurrentSubscription).mockResolvedValue(subscription());

    const state = await subscribe(idleState, form({ planId: 'pln_pro' }));

    expect(state.status).toBe('error');
    expect(subscriptions.createSubscription).not.toHaveBeenCalled();
  });

  it('subscribes a customer whose last subscription was canceled', async () => {
    vi.mocked(subscriptions.getCurrentSubscription).mockResolvedValue(
      subscription({ status: 'canceled' }),
    );

    await expect(subscribe(idleState, form({ planId: 'pln_pro' }))).rejects.toThrow(
      'REDIRECT /account',
    );
    expect(subscriptions.createSubscription).toHaveBeenCalledWith('cus_me', 'pln_pro');
  });
});

describe('changePlan (R18)', () => {
  it("never touches another customer's subscription", async () => {
    vi.mocked(subscriptions.getSubscription).mockResolvedValue(
      subscription({ customerId: 'cus_other' }),
    );

    const state = await changePlan(idleState, form({ subscriptionId: 'sub_1', planId: 'pln_pro' }));

    expect(state.message).toBe('Assinatura não encontrada.');
    expect(subscriptions.changePlan).not.toHaveBeenCalled();
  });

  it('rejects the current plan', async () => {
    vi.mocked(subscriptions.getSubscription).mockResolvedValue(subscription());

    const state = await changePlan(
      idleState,
      form({ subscriptionId: 'sub_1', planId: 'pln_starter' }),
    );

    expect(state.fieldErrors).toEqual({ planId: 'Este já é o seu plano.' });
  });

  it('changes the plan and refreshes the page', async () => {
    const { refresh } = await import('next/cache');
    vi.mocked(subscriptions.getSubscription).mockResolvedValue(subscription());

    const state = await changePlan(idleState, form({ subscriptionId: 'sub_1', planId: 'pln_pro' }));

    expect(subscriptions.changePlan).toHaveBeenCalledWith('sub_1', 'pln_pro');
    expect(refresh).toHaveBeenCalled();
    expect(state).toEqual({ status: 'success', message: 'Plano alterado para pln_pro.' });
  });
});

describe('cancelSubscription (R18)', () => {
  it('cancels with the chosen reason', async () => {
    vi.mocked(subscriptions.getSubscription).mockResolvedValue(subscription());

    const state = await cancelSubscription(
      idleState,
      form({ subscriptionId: 'sub_1', reason: 'Encerrou o negócio' }),
    );

    expect(subscriptions.cancelSubscription).toHaveBeenCalledWith('sub_1', 'Encerrou o negócio');
    expect(state.status).toBe('success');
  });

  it('does not cancel twice', async () => {
    vi.mocked(subscriptions.getSubscription).mockResolvedValue(
      subscription({ status: 'canceled' }),
    );

    const state = await cancelSubscription(
      idleState,
      form({ subscriptionId: 'sub_1', reason: '' }),
    );

    expect(state.status).toBe('error');
    expect(subscriptions.cancelSubscription).not.toHaveBeenCalled();
  });
});

describe('expected failures', () => {
  const GENERIC = 'Não foi possível concluir agora. Tente de novo em instantes.';
  const change = form({ subscriptionId: 'sub_1', planId: 'pln_pro' });
  const cancel = form({ subscriptionId: 'sub_1', reason: '' });

  it('keeps the typed values when the sign-up fails', async () => {
    vi.mocked(customers.createCustomer).mockRejectedValue(ApiError.network());
    const values = { name: 'Ana Silva', email: 'ana@example.com', company: '' };

    const state = await signUp(idleState, form({ planId: 'pln_pro', ...values }));

    expect(state).toEqual({ status: 'error', message: GENERIC, values });
  });

  it('refuses to subscribe to a retired plan', async () => {
    const state = await subscribe(idleState, form({ planId: 'pln_legacy' }));

    expect(state.message).toBe('Este plano não está mais disponível.');
  });

  it('refuses to change to a retired plan', async () => {
    vi.mocked(subscriptions.getSubscription).mockResolvedValue(subscription());

    const state = await changePlan(
      idleState,
      form({ subscriptionId: 'sub_1', planId: 'pln_legacy' }),
    );

    expect(state.message).toBe('Este plano não está mais disponível.');
    expect(subscriptions.changePlan).not.toHaveBeenCalled();
  });

  it('validates the dialogs again on the server (R21)', async () => {
    const changed = await changePlan(idleState, form({ subscriptionId: 'sub_1', planId: '' }));
    const canceled = await cancelSubscription(
      idleState,
      form({ subscriptionId: 'sub_1', reason: 'outro' }),
    );

    expect(changed.fieldErrors).toEqual({ planId: 'Escolha um plano.' });
    expect(canceled.message).toBe('Escolha um motivo da lista.');
  });

  it('says when the subscription does not exist', async () => {
    vi.mocked(subscriptions.getSubscription).mockRejectedValue(
      new ApiError(404, 'NOT_FOUND', 'Not found'),
    );

    const state = await changePlan(idleState, change);

    expect(state.message).toBe('Assinatura não encontrada.');
  });

  it('asks to try again when the API is down', async () => {
    vi.mocked(subscriptions.getSubscription).mockRejectedValue(ApiError.network());
    vi.mocked(subscriptions.getCurrentSubscription).mockRejectedValue(ApiError.network());

    const states = await Promise.all([
      changePlan(idleState, change),
      cancelSubscription(idleState, cancel),
      subscribe(idleState, form({ planId: 'pln_pro' })),
    ]);

    expect(states.map((state) => state.message)).toEqual([GENERIC, GENERIC, GENERIC]);
  });
});
