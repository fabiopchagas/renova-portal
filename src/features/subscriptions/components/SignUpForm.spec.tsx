import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { signUp } from '../actions';
import { SignUpForm } from './SignUpForm';

vi.mock('../actions', () => ({ signUp: vi.fn() }));

describe('SignUpForm (R14, R21, R34)', () => {
  it('validates before calling the server', async () => {
    const user = userEvent.setup();
    render(<SignUpForm planId="pln_pro" trialDays={14} />);

    await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'ana');
    await user.click(screen.getByRole('button', { name: 'Começar 14 dias grátis' }));

    expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveAccessibleDescription(
      'Campo obrigatório.',
    );
    expect(screen.getByRole('textbox', { name: 'E-mail' })).toHaveAccessibleDescription(
      'Informe um e-mail válido.',
    );
    expect(signUp).not.toHaveBeenCalled();
  });

  it('shows the server field errors, keeps the values and offers to sign in', async () => {
    vi.mocked(signUp).mockResolvedValue({
      status: 'error',
      message: 'Revise os campos destacados.',
      code: 'EMAIL_TAKEN',
      fieldErrors: { email: 'Já existe uma conta com este e-mail.' },
      values: { name: 'Ana', email: 'ana@example.com', company: '' },
    });
    const user = userEvent.setup();
    render(<SignUpForm planId="pln_pro" trialDays={14} />);

    await user.type(screen.getByRole('textbox', { name: 'Nome' }), 'Ana');
    await user.type(screen.getByRole('textbox', { name: 'E-mail' }), 'ana@example.com');
    await user.click(screen.getByRole('button', { name: 'Começar 14 dias grátis' }));

    expect(await screen.findByText('Revise os campos destacados.')).toBeInTheDocument();
    const email = screen.getByRole('textbox', { name: 'E-mail' });

    expect(email).toHaveAccessibleDescription(/Já existe uma conta com este e-mail\./);
    expect(email).toHaveValue('ana@example.com');
    expect(screen.getByRole('link', { name: 'Entrar na minha conta' })).toHaveAttribute(
      'href',
      '/sign-in?next=/subscribe/pln_pro',
    );

    const formData = vi.mocked(signUp).mock.calls[0][1];

    expect(formData.get('planId')).toBe('pln_pro');
    expect(formData.get('email')).toBe('ana@example.com');
  });
});
