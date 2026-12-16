import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { getCustomer } from '@/lib/api/customers';
import { getPlan } from '@/lib/api/plans';
import { getCurrentSubscription } from '@/lib/api/subscriptions';
import { getSession } from '@/lib/auth/session';
import { createCustomer, createPlan, createSubscription } from '@/tests/factories';
import { renderPage } from '@/tests/helpers/render-page';
import SubscribePage, { generateMetadata } from './page';

vi.mock('@/features/subscriptions/actions', () => ({ signUp: vi.fn(), subscribe: vi.fn() }));
vi.mock('@/lib/api/customers', () => ({ getCustomer: vi.fn() }));
vi.mock('@/lib/api/plans', () => ({ getPlan: vi.fn() }));
vi.mock('@/lib/api/subscriptions', () => ({ getCurrentSubscription: vi.fn(), TRIAL_DAYS: 14 }));
vi.mock('@/lib/auth/session', () => ({ getSession: vi.fn() }));
vi.mock('next/navigation', () => ({
  notFound: vi.fn(() => {
    throw new Error('NOT_FOUND');
  }),
}));

const props = () => ({
  params: Promise.resolve({ planId: 'pln_pro' }),
  searchParams: Promise.resolve({}),
});

beforeEach(() => {
  vi.mocked(getPlan).mockResolvedValue(createPlan());
  vi.mocked(getSession).mockResolvedValue({ customerId: 'cus_me', expiresAt: 0 });
  vi.mocked(getCustomer).mockResolvedValue(createCustomer());
});

describe('subscribe page', () => {
  it('asks visitors to create an account (R13)', async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    await renderPage(<SubscribePage {...props()} />);

    expect(screen.getByRole('heading', { name: 'Crie sua conta' })).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Nome' })).toBeInTheDocument();
  });

  it('asks signed-in customers only to confirm (R15)', async () => {
    vi.mocked(getCurrentSubscription).mockResolvedValue(undefined);

    await renderPage(<SubscribePage {...props()} />);

    expect(screen.getByRole('button', { name: /Assinar o Pro/ })).toBeInTheDocument();
    expect(screen.getByText('Ana Silva')).toBeInTheDocument();
  });

  it('sends customers with an open subscription to the account (R15)', async () => {
    vi.mocked(getCurrentSubscription).mockResolvedValue(createSubscription());

    await renderPage(<SubscribePage {...props()} />);

    expect(screen.getByRole('link', { name: 'Ir para minha conta' })).toBeInTheDocument();
  });

  it('does not find retired plans', async () => {
    vi.mocked(getPlan).mockResolvedValue(createPlan({ active: false }));

    const metadata = await generateMetadata(props());
    const rendering = renderPage(<SubscribePage {...props()} />);

    await expect(rendering).rejects.toThrow('NOT_FOUND');
    expect(metadata.title).toBe('Plano não encontrado');
  });
});
