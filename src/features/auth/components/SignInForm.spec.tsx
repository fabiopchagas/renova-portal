import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { signIn } from '../actions';
import { SignInForm } from './SignInForm';

vi.mock('../actions', () => ({ signIn: vi.fn() }));

describe('SignInForm (R9, R34)', () => {
  it('asks for a valid e-mail before calling the server', async () => {
    const user = userEvent.setup();
    render(<SignInForm next="/account" />);

    await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'ana');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveAccessibleDescription(
      'Informe um e-mail válido.',
    );
    expect(signIn).not.toHaveBeenCalled();
  });

  it('sends the e-mail with the page to return to', async () => {
    vi.mocked(signIn).mockResolvedValue({ status: 'error', message: 'Tente de novo.' });
    const user = userEvent.setup();
    render(<SignInForm next="/account/invoices" />);

    await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'ana@example.com');
    await user.click(screen.getByRole('button', { name: 'Entrar' }));

    expect(await screen.findByText('Tente de novo.')).toBeInTheDocument();
    expect(Object.fromEntries(vi.mocked(signIn).mock.calls[0][1])).toEqual({
      email: 'ana@example.com',
      next: '/account/invoices',
    });
  });
});
