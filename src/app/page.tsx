import { PricingTable } from '@/features/plans/components/PricingTable';
import { ButtonLink } from '@/components/ui/Button';
import { getActivePlans } from '@/lib/api/plans';
import { TRIAL_DAYS } from '@/lib/api/subscriptions';
import styles from './page.module.css';

const HIGHLIGHTS = [
  {
    title: 'Cobrança recorrente',
    text: 'Faturas emitidas a cada ciclo, com acompanhamento do que está em aberto e vencido.',
  },
  {
    title: 'Métricas que importam',
    text: 'MRR, ARR, ARPU e churn calculados a partir das assinaturas, sem planilha.',
  },
  {
    title: 'Autonomia para o cliente',
    text: 'Seu cliente troca de plano, cancela e paga faturas pelo portal.',
  },
];

export default async function HomePage() {
  const plans = await getActivePlans();

  return (
    <>
      <section className={`container ${styles.hero}`} aria-labelledby="hero-title">
        <p className={styles.eyebrow}>Gestão de assinaturas</p>
        <h1 id="hero-title" className={styles.title}>
          Cobrança recorrente sem planilha
        </h1>
        <p className={styles.lead}>
          O Renova cuida de planos, assinaturas e faturas para você focar no produto. Teste qualquer
          plano por {TRIAL_DAYS} dias.
        </p>
        <div className={styles.actions}>
          <ButtonLink href="/#plans" size="lg">
            Ver planos
          </ButtonLink>
          <ButtonLink href="/sign-in" variant="secondary" size="lg">
            Já sou cliente
          </ButtonLink>
        </div>
      </section>

      <ul className={`container ${styles.highlights}`}>
        {HIGHLIGHTS.map((item) => (
          <li key={item.title}>
            <h2>{item.title}</h2>
            <p>{item.text}</p>
          </li>
        ))}
      </ul>

      <section id="plans" className={styles.plans} aria-labelledby="plans-title">
        <div className="container">
          <header className={styles.plansHeader}>
            <h2 id="plans-title">Planos</h2>
            <p>Comece com {TRIAL_DAYS} dias grátis. Troque de plano ou cancele quando quiser.</p>
          </header>
          <PricingTable plans={plans} trialDays={TRIAL_DAYS} />
        </div>
      </section>
    </>
  );
}
