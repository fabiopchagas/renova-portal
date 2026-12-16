import type { Metadata, Route } from 'next';
import { redirect } from 'next/navigation';
import styles from '@/components/layout/AuthLayout.module.css';
import { SignInForm } from '@/features/auth/components/SignInForm';
import { Alert } from '@/components/ui/Alert';
import { getDemoEmail } from '@/lib/api/subscriptions';
import { safeNextPath } from '@/lib/auth/config';
import { getSession } from '@/lib/auth/session';

export const instant = false;

export const metadata: Metadata = {
  title: 'Entrar',
  robots: { index: false },
};

async function DemoHint() {
  const email = await getDemoEmail().catch(() => undefined);
  if (!email) return null;
  return (
    <Alert tone="info" title="Ambiente de demonstração">
      <p>
        Não há senha: basta o e-mail de um cliente cadastrado. Experimente <strong>{email}</strong>.
      </p>
    </Alert>
  );
}

export default async function SignInPage({ searchParams }: PageProps<'/sign-in'>) {
  const next = safeNextPath((await searchParams).next);
  if (await getSession()) redirect(next as Route);

  return (
    <div className={`container ${styles.narrow}`}>
      <h1 className={styles.title}>Entrar</h1>
      <p className={styles.lead}>Acompanhe sua assinatura, troque de plano e pague faturas.</p>
      <div className={styles.group}>
        <DemoHint />
        <div className={styles.panel}>
          <SignInForm next={next} />
        </div>
      </div>
    </div>
  );
}
