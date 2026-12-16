import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getDemoEmail } from '@/lib/api/subscriptions';
import { getSession } from '@/lib/auth/session';
import { renderPage } from '@/tests/helpers/render-page';
import SignInPage from './page';

vi.mock('@/features/auth/actions', () => ({ signIn: vi.fn() }));
vi.mock('@/lib/api/subscriptions', () => ({ getDemoEmail: vi.fn() }));
vi.mock('@/lib/auth/session', () => ({ getSession: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT ${url}`);
  }),
}));

const page = (next?: string) => (
  <SignInPage params={Promise.resolve({})} searchParams={Promise.resolve({ next })} />
);

describe('sign-in page (R9, R12)', () => {
  it('suggests a demo e-mail and keeps the page to return to', async () => {
    vi.mocked(getSession).mockResolvedValue(null);
    vi.mocked(getDemoEmail).mockResolvedValue('ana@example.com');

    await renderPage(page('/account/invoices'));

    expect(screen.getByText('ana@example.com')).toBeInTheDocument();
    expect(document.querySelector('[name="next"]')).toHaveValue('/account/invoices');
  });

  it('works without the suggestion when the API is down', async () => {
    vi.mocked(getSession).mockResolvedValue(null);
    vi.mocked(getDemoEmail).mockRejectedValue(new Error('offline'));

    await renderPage(page());

    expect(screen.queryByText('Ambiente de demonstração')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toBeInTheDocument();
  });

  it('skips the form for signed-in customers', async () => {
    vi.mocked(getSession).mockResolvedValue({ customerId: 'cus_me', expiresAt: 0 });

    const rendering = renderPage(page('/account/invoices'));

    await expect(rendering).rejects.toThrow('REDIRECT /account/invoices');
  });
});
