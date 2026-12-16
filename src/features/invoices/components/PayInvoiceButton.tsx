'use client';

import { useActionState } from 'react';
import { payInvoice } from '../actions';
import { idleState } from '@/lib/form-state';
import { SubmitButton } from '@/components/ui/SubmitButton';
import styles from './InvoiceTable.module.css';

export function PayInvoiceButton({ invoiceId, label }: { invoiceId: string; label: string }) {
  const [state, action] = useActionState(payInvoice, idleState);

  return (
    <form action={action} className={styles.payForm}>
      <input type="hidden" name="invoiceId" value={invoiceId} />
      <SubmitButton size="sm" aria-label={label}>
        Pagar
      </SubmitButton>
      <span
        role="status"
        className={state.status === 'error' ? styles.payError : 'visually-hidden'}
      >
        {state.status !== 'idle' ? state.message : ''}
      </span>
    </form>
  );
}
