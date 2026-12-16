import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { getSession } from '@/lib/auth/session';
import { renderPage } from '@/tests/helpers/render-page';
import { AccountLinks } from './AccountLinks';

vi.mock('../actions', () => ({ signOut: vi.fn() }));
vi.mock('@/lib/auth/session', () => ({ getSession: vi.fn() }));

describe('AccountLinks', () => {
  it('invites visitors to sign in', async () => {
    vi.mocked(getSession).mockResolvedValue(null);

    await renderPage(<AccountLinks />);

    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', '/sign-in');
  });

  it('links signed-in customers to the account', async () => {
    vi.mocked(getSession).mockResolvedValue({ customerId: 'cus_me', expiresAt: 0 });

    await renderPage(<AccountLinks />);

    expect(screen.getByRole('link', { name: 'Minha conta' })).toHaveAttribute('href', '/account');
    expect(screen.getByRole('button', { name: 'Sair' })).toBeInTheDocument();
  });
});
