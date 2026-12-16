import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCustomer } from '@/lib/api/customers';
import { ApiError } from '@/lib/api/errors';
import { listInvoices } from '@/lib/api/invoices';
import { getPlans } from '@/lib/api/plans';
import { getCurrentSubscription } from '@/lib/api/subscriptions';
import { verifySession } from '@/lib/auth/session';
import {
  createCustomer,
  createInvoice,
  createPage,
  createPlan,
  createSubscription,
} from '@/tests/factories';
import { renderPage } from '@/tests/helpers/render-page';
import AccountPage from './page';

vi.mock('@/features/auth/actions', () => ({ signOut: vi.fn() }));
vi.mock('@/features/invoices/actions', () => ({ payInvoice: vi.fn() }));
vi.mock('@/features/subscriptions/actions', () => ({
  changePlan: vi.fn(),
  cancelSubscription: vi.fn(),
}));
vi.mock('@/lib/api/customers', () => ({ getCustomer: vi.fn() }));
vi.mock('@/lib/api/invoices', () => ({ listInvoices: vi.fn() }));
vi.mock('@/lib/api/plans', () => ({ getPlans: vi.fn() }));
vi.mock('@/lib/api/subscriptions', () => ({ getCurrentSubscription: vi.fn() }));
vi.mock('@/lib/auth/session', () => ({ verifySession: vi.fn() }));

beforeEach(() => {
  vi.mocked(verifySession).mockResolvedValue({ customerId: 'cus_me', expiresAt: 0 });
  vi.mocked(getCustomer).mockResolvedValue(createCustomer());
  vi.mocked(getCurrentSubscription).mockResolvedValue(createSubscription());
  vi.mocked(getPlans).mockResolvedValue([createPlan()]);
});

describe('account page (R16)', () => {
  it('shows the subscription and the latest invoices', async () => {
    vi.mocked(listInvoices).mockResolvedValue(createPage([createInvoice()], { total: 12 }));

    await renderPage(<AccountPage />);

    expect(screen.getByText('Ana Silva')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Assinatura' })).toHaveTextContent('Ativa');
    expect(screen.getByRole('link', { name: /Ver todas as 12 faturas/ })).toBeInTheDocument();
  });

  it('offers to sign out when the customer no longer exists', async () => {
    vi.mocked(getCustomer).mockRejectedValue(new ApiError(404, 'NOT_FOUND', 'Not found'));

    await renderPage(<AccountPage />);

    expect(screen.getByText('Conta não encontrada')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
  });

  it('leaves other failures to the error page (R23)', async () => {
    vi.mocked(getCustomer).mockRejectedValue(new Error('offline'));

    const rendering = renderPage(<AccountPage />);

    await expect(rendering).rejects.toThrow('offline');
  });
});
