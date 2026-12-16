import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createPlan } from '@/tests/factories';
import { normalizeSpaces } from '@/tests/helpers/text';
import { PricingTable } from './PricingTable';

const plans = [
  createPlan({ id: 'pln_starter', name: 'Starter', priceCents: 4_900 }),
  createPlan({ id: 'pln_pro', name: 'Pro', priceCents: 14_900 }),
  createPlan({ id: 'pln_pro_annual', name: 'Pro Anual', interval: 'year', priceCents: 149_000 }),
];

describe('PricingTable (R6, R8)', () => {
  it('groups plans by billing interval behind a radio toggle', () => {
    const { container } = render(<PricingTable plans={plans} trialDays={14} />);

    const toggle = screen.getByRole('group', { name: 'Cobrança' });

    expect(within(toggle).getByRole('radio', { name: 'Mensal' })).toBeChecked();
    expect(within(toggle).getByRole('radio', { name: 'Anual' })).not.toBeChecked();

    const monthly = container.querySelector('[data-interval="month"]')!;
    const yearly = container.querySelector('[data-interval="year"]')!;

    expect(within(monthly as HTMLElement).getAllByRole('article')).toHaveLength(2);
    expect(within(yearly as HTMLElement).getAllByRole('article')).toHaveLength(1);
  });

  it('shows the monthly equivalent of annual plans', () => {
    render(<PricingTable plans={plans} trialDays={14} />);
    const annual = screen.getByRole('article', { name: 'Pro Anual' });

    expect(normalizeSpaces(annual.textContent)).toContain('R$ 1.490,00/ano');
    expect(normalizeSpaces(annual.textContent)).toContain('Equivale a R$ 124,17/mês');
  });

  it('gives each call to action a unique accessible name', () => {
    render(<PricingTable plans={plans} trialDays={14} />);
    const link = screen.getByRole('link', { name: 'Testar 14 dias grátis o plano Pro' });

    expect(link).toHaveAttribute('href', '/subscribe/pln_pro');
  });

  it('hides the toggle when there is a single interval', () => {
    render(<PricingTable plans={plans.slice(0, 2)} trialDays={14} />);

    expect(screen.queryByRole('radio')).not.toBeInTheDocument();
  });
});
