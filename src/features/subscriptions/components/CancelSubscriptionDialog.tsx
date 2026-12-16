'use client';

import { useState } from 'react';
import { useActionForm } from '@/components/form/useActionForm';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { SelectField } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { cancelSubscription } from '../actions';
import { CANCEL_REASONS } from '../constants/cancel-reasons';
import { cancelSchema } from '../schemas/subscription.schema';
import styles from './SubscriptionDialog.module.css';

const REASON_OPTIONS = CANCEL_REASONS.map((reason) => ({ value: reason, label: reason }));

export function CancelSubscriptionDialog({
  subscriptionId,
  planName,
}: {
  subscriptionId: string;
  planName: string;
}) {
  const [open, setOpen] = useState(false);
  const { state, pending, formProps, field, register } = useActionForm(
    cancelSchema,
    cancelSubscription,
  );

  return (
    <>
      <Button variant="ghost" onClick={() => setOpen(true)}>
        Cancelar assinatura
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Cancelar assinatura"
        description={
          <p className={styles.dialogText}>
            O cancelamento do plano <strong>{planName}</strong> é imediato e não pode ser desfeito.
            Para voltar, será preciso assinar de novo.
          </p>
        }
      >
        <form {...formProps} className={styles.form}>
          <FormMessage state={state} />
          <input type="hidden" {...register('subscriptionId')} value={subscriptionId} />
          <SelectField
            label="Motivo"
            options={REASON_OPTIONS}
            placeholder="Prefiro não dizer"
            optional
            {...field('reason')}
          />
          <div className={styles.actions}>
            <SubmitButton variant="danger" loading={pending}>
              Cancelar assinatura
            </SubmitButton>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Manter assinatura
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
