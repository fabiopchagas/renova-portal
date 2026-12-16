'use client';

import styles from '@/components/form/Form.module.css';
import { useActionForm } from '@/components/form/useActionForm';
import { TextField } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { signIn } from '../actions';
import { signInSchema } from '../schemas/sign-in.schema';

export function SignInForm({ next }: { next: string }) {
  const { state, pending, formProps, field } = useActionForm(signInSchema, signIn);

  return (
    <form {...formProps} className={styles.form}>
      <FormMessage state={state} />
      <input type="hidden" name="next" value={next} />
      <TextField label="E-mail" type="email" autoComplete="email" required {...field('email')} />
      <SubmitButton block size="lg" loading={pending}>
        Entrar
      </SubmitButton>
    </form>
  );
}
