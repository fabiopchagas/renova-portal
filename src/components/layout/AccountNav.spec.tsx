import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AccountNav } from './AccountNav';

vi.mock('next/navigation', () => ({ usePathname: () => '/account/invoices' }));

describe('AccountNav', () => {
  it('marks the current page', () => {
    render(<AccountNav />);

    expect(screen.getByRole('link', { name: 'Faturas' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Assinatura' })).not.toHaveAttribute('aria-current');
  });
});
