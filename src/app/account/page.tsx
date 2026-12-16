import { Suspense } from 'react';
import styles from './account.module.css';
import { AccountMissing } from '@/features/auth/components/AccountMissing';
import { InvoiceTable } from '@/features/invoices/components/InvoiceTable';
import tableStyles from '@/features/invoices/components/InvoiceTable.module.css';
import { SubscriptionCard } from '@/features/subscriptions/components/SubscriptionCard';
import { ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { getCustomer } from '@/lib/api/customers';
import { isApiError } from '@/lib/api/errors';
import { listInvoices } from '@/lib/api/invoices';
import { getPlans } from '@/lib/api/plans';
import { getCurrentSubscription } from '@/lib/api/subscriptions';
import { verifySession } from '@/lib/auth/session';

const RECENT_INVOICES = 5;

async function AccountOverview() {
  const { customerId } = await verifySession();

  const customer = await getCustomer(customerId).catch((error: unknown) => {
    if (isApiError(error, 'NOT_FOUND')) return undefined;
    throw error;
  });
  if (!customer) return <AccountMissing />;

  const [subscription, plans, invoices] = await Promise.all([
    getCurrentSubscription(customerId),
    getPlans(),
    listInvoices(customerId, 1, RECENT_INVOICES),
  ]);

  return (
    <div className="stack">
      <p className={styles.greeting}>
        Olá, <strong>{customer.name}</strong> · {customer.email}
      </p>
      <SubscriptionCard subscription={subscription} plans={plans} />
      <Card title="Últimas faturas" flush>
        <InvoiceTable invoices={invoices.data} caption="Últimas faturas" />
        {invoices.meta.total > RECENT_INVOICES && (
          <div className={tableStyles.footer}>
            <ButtonLink href="/account/invoices" variant="secondary" size="sm">
              Ver todas as {invoices.meta.total} faturas
            </ButtonLink>
          </div>
        )}
      </Card>
    </div>
  );
}

function AccountSkeleton() {
  return (
    <div className="stack" aria-busy="true" aria-label="Carregando sua conta">
      <div className={styles.skeleton} style={{ height: '1.5rem', width: '18rem' }} />
      <div className={styles.skeleton} style={{ height: '16rem' }} />
      <div className={styles.skeleton} style={{ height: '18rem' }} />
    </div>
  );
}

export default function AccountPage() {
  return (
    <Suspense fallback={<AccountSkeleton />}>
      <AccountOverview />
    </Suspense>
  );
}
