import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { createPlan, createSubscription } from '@/tests/factories';
import { normalizeSpaces } from '@/tests/helpers/text';
import { SubscriptionCard } from './SubscriptionCard';

vi.mock('../actions', () => ({ changePlan: vi.fn(), cancelSubscription: vi.fn() }));

const plans = [createPlan(), createPlan({ id: 'pln_starter', name: 'Starter' })];
const card = () => screen.getByRole('region', { name: 'Assinatura' });

describe('SubscriptionCard (R16, R17)', () => {
  it('shows the plan, price and renewal date of an active subscription', () => {
    render(<SubscriptionCard subscription={createSubscription()} plans={plans} />);

    expect(normalizeSpaces(card().textContent)).toContain('R$ 149,00/mês · cobrança mensal');
    expect(card()).toHaveTextContent('Próxima renovação17 de dezembro de 2026');
    expect(screen.getByRole('button', { name: 'Trocar de plano' })).toBeEnabled();
  });

  it('shows when the trial ends', () => {
    const subscription = createSubscription({
      status: 'trialing',
      trialEndsAt: '2026-12-20T12:00:00.000Z',
    });

    render(<SubscriptionCard subscription={subscription} plans={plans} />);

    expect(card()).toHaveTextContent('Fim do período de teste20 de dezembro de 2026');
  });

  it('links to the invoices when a payment is pending', () => {
    render(
      <SubscriptionCard subscription={createSubscription({ status: 'past_due' })} plans={plans} />,
    );

    expect(screen.getByRole('link', { name: 'ver faturas' })).toHaveAttribute(
      'href',
      '/account/invoices',
    );
  });

  it('offers to subscribe again after a cancellation', () => {
    const subscription = createSubscription({
      status: 'canceled',
      canceledAt: '2026-12-10T12:00:00.000Z',
    });

    render(<SubscriptionCard subscription={subscription} plans={plans} />);

    expect(card()).toHaveTextContent('foi cancelada em 10 de dezembro de 2026');
    expect(screen.getByRole('link', { name: 'Assinar de novo' })).toBeInTheDocument();
  });

  it('points to the plans when there is no subscription', () => {
    render(<SubscriptionCard subscription={undefined} plans={plans} />);

    expect(screen.getByRole('link', { name: 'Ver planos' })).toHaveAttribute('href', '/#plans');
  });
});
