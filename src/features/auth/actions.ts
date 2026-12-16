'use server';

import type { Route } from 'next';
import { redirect } from 'next/navigation';
import { findCustomerByEmail } from '@/lib/api/customers';
import { safeNextPath } from '@/lib/auth/config';
import { createSession, deleteSession } from '@/lib/auth/session';
import { readForm, toFieldErrors } from '@/lib/form-data';
import { errorState, type FormState } from '@/lib/form-state';
import { signInSchema } from './schemas/sign-in.schema';

export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = readForm(formData, ['email', 'next']);
  const parsed = signInSchema.safeParse(values);
  if (!parsed.success) {
    return errorState('Revise o e-mail informado.', {
      fieldErrors: toFieldErrors(parsed.error),
      values,
    });
  }

  let customerId: string | undefined;
  try {
    customerId = (await findCustomerByEmail(parsed.data.email))?.id;
  } catch {
    return errorState('Não foi possível entrar agora. Tente de novo em instantes.', { values });
  }
  if (!customerId) {
    return errorState('Revise o e-mail informado.', {
      fieldErrors: { email: 'Não encontramos uma conta com este e-mail.' },
      values,
    });
  }

  await createSession(customerId);
  redirect(safeNextPath(values.next) as Route);
}

export async function signOut(): Promise<void> {
  await deleteSession();
  redirect('/');
}
