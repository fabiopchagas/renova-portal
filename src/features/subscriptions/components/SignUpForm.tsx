'use client';

import Link from 'next/link';
import styles from '@/components/form/Form.module.css';
import { useActionForm } from '@/components/form/useActionForm';
import { TextField } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { signUp } from '../actions';
import { signUpSchema } from '../schemas/sign-up.schema';

export function SignUpForm({ planId, trialDays }: { planId: string; trialDays: number }) {
  const { state, pending, formProps, field } = useActionForm(signUpSchema, signUp);
  const email = field('email');
  const emailTaken = state.code === 'EMAIL_TAKEN' && email.error === state.fieldErrors?.email;

  return (
    <form {...formProps} className={styles.form}>
      <FormMessage state={state} />
      <input type="hidden" name="planId" value={planId} />
      <TextField label="Nome" autoComplete="name" required {...field('name')} />
      <TextField
        label="E-mail"
        type="email"
        autoComplete="email"
        required
        {...email}
        error={
          emailTaken ? (
            <>
              {email.error}{' '}
              <Link href={`/sign-in?next=/subscribe/${planId}`}>Entrar na minha conta</Link>
            </>
          ) : (
            email.error
          )
        }
      />
      <TextField label="Empresa" autoComplete="organization" optional {...field('company')} />
      <SubmitButton block size="lg" loading={pending}>
        Começar {trialDays} dias grátis
      </SubmitButton>
      <p className={styles.footnote}>
        Nenhuma cobrança durante o teste. Ao final, a primeira fatura é emitida automaticamente.
      </p>
    </form>
  );
}
