import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ConfirmSubscribeForm } from '@/features/subscriptions/components/ConfirmSubscribeForm';
import styles from '@/components/layout/AuthLayout.module.css';
import { SignUpForm } from '@/features/subscriptions/components/SignUpForm';
import { PlanCard } from '@/features/plans/components/PlanCard';
import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { getCustomer } from '@/lib/api/customers';
import { getPlan } from '@/lib/api/plans';
import { getCurrentSubscription, TRIAL_DAYS } from '@/lib/api/subscriptions';
import type { Plan } from '@/lib/api/types';
import { getSession } from '@/lib/auth/session';
import { isOpenSubscription } from '@/lib/status';

export const instant = false;

async function getAvailablePlan(id: string) {
  const plan = await getPlan(id);
  return plan?.active ? plan : undefined;
}

export async function generateMetadata({
  params,
}: PageProps<'/subscribe/[planId]'>): Promise<Metadata> {
  const plan = await getAvailablePlan((await params).planId);
  return { title: plan ? `Assinar o ${plan.name}` : 'Plano não encontrado' };
}

async function SubscribeArea({ plan }: { plan: Plan }) {
  const session = await getSession();

  if (!session) {
    return (
      <>
        <h2>Crie sua conta</h2>
        <SignUpForm planId={plan.id} trialDays={TRIAL_DAYS} />
        <p className={styles.after}>
          Já é cliente? <Link href={`/sign-in?next=/subscribe/${plan.id}`}>Entrar</Link>
        </p>
      </>
    );
  }

  const [customer, current] = await Promise.all([
    getCustomer(session.customerId),
    getCurrentSubscription(session.customerId),
  ]);

  if (current && isOpenSubscription(current.status)) {
    return (
      <>
        <h2>Você já tem uma assinatura</h2>
        <div className={styles.group}>
          <Alert tone="info">Para mudar para o {plan.name}, troque de plano pela sua conta.</Alert>
          <ButtonLink href="/account" block>
            Ir para minha conta
          </ButtonLink>
        </div>
      </>
    );
  }

  return (
    <>
      <h2>Confirme sua assinatura</h2>
      <ConfirmSubscribeForm
        planId={plan.id}
        planName={plan.name}
        customerName={customer.name}
        customerEmail={customer.email}
        trialDays={TRIAL_DAYS}
      />
    </>
  );
}

export default async function SubscribePage({ params }: PageProps<'/subscribe/[planId]'>) {
  const plan = await getAvailablePlan((await params).planId);
  if (!plan) notFound();

  return (
    <div className="container">
      <div className={styles.top}>
        <Link href="/#plans" className={styles.back}>
          <Icon name="arrowLeft" /> Todos os planos
        </Link>
      </div>
      <div className={styles.layout}>
        <div>
          <h1 className={styles.title}>Assinar o {plan.name}</h1>
          <p className={styles.lead}>
            {TRIAL_DAYS} dias grátis para testar. Troque de plano ou cancele quando quiser.
          </p>
          <PlanCard plan={plan} trialDays={TRIAL_DAYS} hideAction headingLevel={2} />
        </div>
        <div className={styles.panel}>
          <SubscribeArea plan={plan} />
        </div>
      </div>
    </div>
  );
}
