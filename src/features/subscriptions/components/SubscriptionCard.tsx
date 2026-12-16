import Link from 'next/link';
import type { Plan, Subscription } from '@/lib/api/types';
import { formatCurrency, formatDate } from '@/lib/format';
import { INTERVAL, isOpenSubscription, SUBSCRIPTION_STATUS } from '@/lib/status';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import styles from './SubscriptionCard.module.css';
import { CancelSubscriptionDialog } from './CancelSubscriptionDialog';
import { ChangePlanDialog } from './ChangePlanDialog';

interface SubscriptionCardProps {
  subscription: Subscription | undefined;
  plans: Plan[];
}

const planLabel = (plan: Plan) =>
  `${plan.name} · ${formatCurrency(plan.priceCents)}${INTERVAL[plan.interval].suffix}`;

export function SubscriptionCard({ subscription, plans }: SubscriptionCardProps) {
  if (!subscription) {
    return (
      <Card title="Assinatura">
        <div className={styles.empty}>
          <p>Você ainda não tem uma assinatura.</p>
          <ButtonLink href="/#plans">Ver planos</ButtonLink>
        </div>
      </Card>
    );
  }

  const plan = plans.find((item) => item.id === subscription.planId);
  const status = SUBSCRIPTION_STATUS[subscription.status];
  const planName = plan?.name ?? 'Plano';

  if (!isOpenSubscription(subscription.status)) {
    return (
      <Card title="Assinatura">
        <div className={styles.empty}>
          <p>
            Sua assinatura do plano <strong>{planName}</strong> foi cancelada em{' '}
            {formatDate(subscription.canceledAt)}.
          </p>
          <ButtonLink href="/#plans">Assinar de novo</ButtonLink>
        </div>
      </Card>
    );
  }

  const options = plans
    .filter((item) => item.active)
    .map((item) => ({ value: item.id, label: planLabel(item) }));

  return (
    <Card title="Assinatura">
      {subscription.status === 'past_due' && (
        <div className={styles.alertSpacing}>
          <Alert tone="warning" title="Pagamento pendente">
            <p>
              Há uma fatura vencida. Pague para manter o acesso:{' '}
              <Link href="/account/invoices">ver faturas</Link>.
            </p>
          </Alert>
        </div>
      )}

      <div>
        <p className={styles.planLine}>
          {planName} <Badge tone={status.tone}>{status.label}</Badge>
        </p>
        {plan && (
          <p className={styles.price}>
            {formatCurrency(plan.priceCents)}
            {INTERVAL[plan.interval].suffix} · cobrança{' '}
            {INTERVAL[plan.interval].label.toLowerCase()}
          </p>
        )}
      </div>

      <dl className={styles.details}>
        <div>
          <dt>Assinante desde</dt>
          <dd>{formatDate(subscription.startedAt)}</dd>
        </div>
        {subscription.status === 'trialing' ? (
          <div>
            <dt>Fim do período de teste</dt>
            <dd>{formatDate(subscription.trialEndsAt)}</dd>
          </div>
        ) : (
          <div>
            <dt>Próxima renovação</dt>
            <dd>{formatDate(subscription.currentPeriodEnd)}</dd>
          </div>
        )}
      </dl>

      <div className={styles.actions}>
        <ChangePlanDialog
          subscriptionId={subscription.id}
          currentPlanId={subscription.planId}
          options={options}
        />
        <CancelSubscriptionDialog subscriptionId={subscription.id} planName={planName} />
      </div>
    </Card>
  );
}
