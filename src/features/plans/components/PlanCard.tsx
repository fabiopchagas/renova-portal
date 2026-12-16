import type { Plan } from '@/lib/api/types';
import { formatCurrency, monthlyCents } from '@/lib/format';
import { INTERVAL } from '@/lib/status';
import { ButtonLink } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import styles from './PlanCard.module.css';

export function PlanCard({
  plan,
  trialDays,
  hideAction = false,
  headingLevel = 3,
}: {
  plan: Plan;
  trialDays: number;
  hideAction?: boolean;
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <article className={styles.card} aria-labelledby={`plan-${plan.id}`}>
      <div>
        <Heading id={`plan-${plan.id}`} className={styles.name}>
          {plan.name}
        </Heading>
        <p className={styles.description}>{plan.description}</p>
      </div>

      <p className={styles.price}>
        <span className={styles.amount}>{formatCurrency(plan.priceCents)}</span>
        <span className={styles.suffix}>{INTERVAL[plan.interval].suffix}</span>
      </p>
      {plan.interval === 'year' && (
        <p className={styles.equivalent}>Equivale a {formatCurrency(monthlyCents(plan))}/mês</p>
      )}

      <ul className={styles.features} aria-label={`Recursos do plano ${plan.name}`}>
        {plan.features.map((feature) => (
          <li key={feature}>
            <Icon name="check" />
            {feature}
          </li>
        ))}
      </ul>

      {!hideAction && (
        <div className={styles.cta}>
          <ButtonLink
            href={`/subscribe/${plan.id}`}
            block
            aria-label={`Testar ${trialDays} dias grátis o plano ${plan.name}`}
          >
            Testar {trialDays} dias grátis
          </ButtonLink>
        </div>
      )}
    </article>
  );
}
