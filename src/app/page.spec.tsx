import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getActivePlans } from '@/lib/api/plans';
import { createPlan } from '@/tests/factories';
import { renderPage } from '@/tests/helpers/render-page';
import HomePage from './page';

vi.mock('@/lib/api/plans', () => ({ getActivePlans: vi.fn() }));
vi.mock('@/lib/api/subscriptions', () => ({ TRIAL_DAYS: 14 }));

describe('home page (R6)', () => {
  it('presents the product and the active plans', async () => {
    vi.mocked(getActivePlans).mockResolvedValue([createPlan()]);

    await renderPage(<HomePage />);

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Cobrança recorrente');
    expect(screen.getByRole('article', { name: 'Pro' })).toBeInTheDocument();
  });
});
