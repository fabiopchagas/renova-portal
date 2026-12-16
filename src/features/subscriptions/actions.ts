'use server';

import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { createCustomer } from '@/lib/api/customers';
import { isApiError } from '@/lib/api/errors';
import { getPlan } from '@/lib/api/plans';
import {
  cancelSubscription as cancelSubscriptionRequest,
  changePlan as changePlanRequest,
  createSubscription,
  getCurrentSubscription,
  getSubscription,
} from '@/lib/api/subscriptions';
import { createSession, verifySession } from '@/lib/auth/session';
import { readForm, toFieldErrors } from '@/lib/form-data';
import { errorState, successState, type FormState } from '@/lib/form-state';
import { isOpenSubscription } from '@/lib/status';
import { signUpSchema } from './schemas/sign-up.schema';
import { cancelSchema, changePlanSchema } from './schemas/subscription.schema';

const GENERIC_ERROR = 'Não foi possível concluir agora. Tente de novo em instantes.';

async function getAvailablePlan(planId: string) {
  const plan = await getPlan(planId);
  return plan?.active ? plan : undefined;
}

export async function signUp(_prev: FormState, formData: FormData): Promise<FormState> {
  const planId = readForm(formData, ['planId']).planId;
  const values = readForm(formData, ['name', 'email', 'company']);
  const parsed = signUpSchema.safeParse(values);
  if (!parsed.success) {
    return errorState('Revise os campos destacados.', {
      fieldErrors: toFieldErrors(parsed.error),
      values,
    });
  }
  if (!(await getAvailablePlan(planId))) {
    return errorState('Este plano não está mais disponível.', { values });
  }

  let customerId: string;
  try {
    customerId = (await createCustomer(parsed.data)).id;
  } catch (error) {
    if (isApiError(error, 'CONFLICT')) {
      return errorState('Revise os campos destacados.', {
        fieldErrors: { email: 'Já existe uma conta com este e-mail.' },
        code: 'EMAIL_TAKEN',
        values,
      });
    }
    return errorState(GENERIC_ERROR, { values });
  }

  await createSession(customerId);
  await createSubscription(customerId, planId);
  redirect('/account');
}

export async function subscribe(_prev: FormState, formData: FormData): Promise<FormState> {
  const { customerId } = await verifySession();
  const planId = readForm(formData, ['planId']).planId;
  if (!(await getAvailablePlan(planId))) {
    return errorState('Este plano não está mais disponível.');
  }

  try {
    const current = await getCurrentSubscription(customerId);
    if (current && isOpenSubscription(current.status)) {
      return errorState('Você já tem uma assinatura. Troque de plano pela sua conta.');
    }
    await createSubscription(customerId, planId);
  } catch {
    return errorState(GENERIC_ERROR);
  }
  redirect('/account');
}

async function getOwnSubscription(customerId: string, id: string) {
  try {
    const subscription = await getSubscription(id);
    return subscription.customerId === customerId ? subscription : undefined;
  } catch (error) {
    if (isApiError(error, 'NOT_FOUND')) return undefined;
    throw error;
  }
}

export async function changePlan(_prev: FormState, formData: FormData): Promise<FormState> {
  const { customerId } = await verifySession();
  const parsed = changePlanSchema.safeParse(readForm(formData, ['subscriptionId', 'planId']));
  if (!parsed.success) {
    return errorState('Escolha um plano.', { fieldErrors: toFieldErrors(parsed.error) });
  }
  const { subscriptionId, planId } = parsed.data;

  try {
    const subscription = await getOwnSubscription(customerId, subscriptionId);
    if (!subscription || !isOpenSubscription(subscription.status)) {
      return errorState('Assinatura não encontrada.');
    }
    if (subscription.planId === planId) {
      return errorState('Escolha um plano diferente do atual.', {
        fieldErrors: { planId: 'Este já é o seu plano.' },
      });
    }
    const plan = await getAvailablePlan(planId);
    if (!plan) return errorState('Este plano não está mais disponível.');

    await changePlanRequest(subscriptionId, planId);
    refresh();
    return successState(`Plano alterado para ${plan.name}.`);
  } catch {
    return errorState(GENERIC_ERROR);
  }
}

export async function cancelSubscription(_prev: FormState, formData: FormData): Promise<FormState> {
  const { customerId } = await verifySession();
  const parsed = cancelSchema.safeParse(readForm(formData, ['subscriptionId', 'reason']));
  if (!parsed.success) return errorState('Escolha um motivo da lista.');
  const { subscriptionId, reason } = parsed.data;

  try {
    const subscription = await getOwnSubscription(customerId, subscriptionId);
    if (!subscription || !isOpenSubscription(subscription.status)) {
      return errorState('Assinatura não encontrada.');
    }
    await cancelSubscriptionRequest(subscriptionId, reason);
    refresh();
    return successState('Assinatura cancelada.');
  } catch {
    return errorState(GENERIC_ERROR);
  }
}
