import type { Plan, PlanInterval } from '@/lib/api/types';
import { INTERVAL } from '@/lib/status';
import { PlanCard } from './PlanCard';
import styles from './PricingTable.module.css';

const ORDER: PlanInterval[] = ['month', 'year'];

export function PricingTable({ plans, trialDays }: { plans: Plan[]; trialDays: number }) {
  const intervals = ORDER.filter((interval) => plans.some((plan) => plan.interval === interval));

  return (
    <div className={styles.pricing}>
      {intervals.length > 1 && (
        <fieldset className={styles.toggle}>
          <legend>Cobrança</legend>
          {intervals.map((interval, index) => (
            <label key={interval} className={styles.option}>
              <input type="radio" name="billing" value={interval} defaultChecked={index === 0} />
              <span>{INTERVAL[interval].label}</span>
            </label>
          ))}
        </fieldset>
      )}
      {intervals.map((interval) => (
        <div key={interval} className={styles.grid} data-interval={interval}>
          {plans
            .filter((plan) => plan.interval === interval)
            .map((plan) => (
              <PlanCard key={plan.id} plan={plan} trialDays={trialDays} />
            ))}
        </div>
      ))}
    </div>
  );
}
