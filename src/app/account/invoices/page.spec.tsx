import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { listInvoices } from '@/lib/api/invoices';
import { verifySession } from '@/lib/auth/session';
import { createInvoice, createPage } from '@/tests/factories';
import { renderPage } from '@/tests/helpers/render-page';
import InvoicesPage from './page';

vi.mock('@/features/invoices/actions', () => ({ payInvoice: vi.fn() }));
vi.mock('@/lib/api/invoices', () => ({ listInvoices: vi.fn() }));
vi.mock('@/lib/auth/session', () => ({ verifySession: vi.fn() }));
vi.mock('next/navigation', () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT ${url}`);
  }),
}));

const page = (pageNumber: string) => (
  <InvoicesPage params={Promise.resolve({})} searchParams={Promise.resolve({ page: pageNumber })} />
);

beforeEach(() => {
  vi.mocked(verifySession).mockResolvedValue({ customerId: 'cus_me', expiresAt: 0 });
  vi.mocked(listInvoices).mockResolvedValue(
    createPage([createInvoice()], { total: 25, totalPages: 3 }),
  );
});

describe('invoices page (R19)', () => {
  it('lists the page from the URL', async () => {
    await renderPage(page('2'));

    expect(listInvoices).toHaveBeenCalledWith('cus_me', 2);
    expect(screen.getByRole('link', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Anterior' })).toHaveAttribute(
      'href',
      '/account/invoices',
    );
  });

  it('goes to the last page when the number is too high', async () => {
    const rendering = renderPage(page('9'));

    await expect(rendering).rejects.toThrow('REDIRECT /account/invoices?page=3');
  });
});
