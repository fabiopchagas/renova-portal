'use client';

import { useState } from 'react';
import { useActionForm } from '@/components/form/useActionForm';
import type { FormState } from '@/lib/form-state';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { SelectField, type SelectOption } from '@/components/ui/Field';
import { FormMessage } from '@/components/ui/FormMessage';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { changePlan } from '../actions';
import { changePlanSchema } from '../schemas/subscription.schema';
import styles from './SubscriptionDialog.module.css';

interface ChangePlanDialogProps {
  subscriptionId: string;
  currentPlanId: string;
  options: SelectOption[];
}

export function ChangePlanDialog({
  subscriptionId,
  currentPlanId,
  options,
}: ChangePlanDialogProps) {
  const [open, setOpen] = useState(false);
  const { state, pending, formProps, field, register } = useActionForm(
    changePlanSchema,
    async (prev: FormState, formData: FormData) => {
      const result = await changePlan(prev, formData);
      if (result.status === 'success') setOpen(false);
      return result;
    },
  );

  const choices = options.filter((option) => option.value !== currentPlanId);

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)} disabled={!choices.length}>
        Trocar de plano
      </Button>
      {state.status === 'success' && (
        <p role="status" className={styles.actionMessage}>
          {state.message}
        </p>
      )}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Trocar de plano"
        description="A mudança vale a partir de agora. O valor novo aparece na próxima fatura."
      >
        <form {...formProps} className={styles.form}>
          {state.status === 'error' && <FormMessage state={state} />}
          <input type="hidden" {...register('subscriptionId')} value={subscriptionId} />
          <SelectField
            label="Novo plano"
            options={choices}
            placeholder="Escolha um plano"
            required
            {...field('planId')}
          />
          <div className={styles.actions}>
            <SubmitButton loading={pending}>Confirmar troca</SubmitButton>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Voltar
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
