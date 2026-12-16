'use client';

import { useActionState } from 'react';
import { subscribe } from '../actions';
import { idleState } from '@/lib/form-state';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubmitButton } from '@/components/ui/SubmitButton';
import styles from '@/components/form/Form.module.css';

export function ConfirmSubscribeForm({
  planId,
  planName,
  customerName,
  customerEmail,
  trialDays,
}: {
  planId: string;
  planName: string;
  customerName: string;
  customerEmail: string;
  trialDays: number;
}) {
  const [state, action] = useActionState(subscribe, idleState);

  return (
    <form action={action} className={styles.form}>
      <FormMessage state={state} />
      <input type="hidden" name="planId" value={planId} />
      <p className={styles.footnote}>
        Assinando como <strong>{customerName}</strong> ({customerEmail}).
      </p>
      <SubmitButton block size="lg">
        Assinar o {planName} com {trialDays} dias grátis
      </SubmitButton>
    </form>
  );
}
