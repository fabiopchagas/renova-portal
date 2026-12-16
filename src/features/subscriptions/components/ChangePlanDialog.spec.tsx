import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { changePlan } from '../actions';
import { ChangePlanDialog } from './ChangePlanDialog';

vi.mock('../actions', () => ({ changePlan: vi.fn() }));

const options = [
  { value: 'pln_starter', label: 'Starter' },
  { value: 'pln_pro', label: 'Pro' },
  { value: 'pln_business', label: 'Business' },
];

describe('ChangePlanDialog (R18)', () => {
  it('offers only other plans and closes with a confirmation', async () => {
    vi.mocked(changePlan).mockResolvedValue({
      status: 'success',
      message: 'Plano alterado para Business.',
    });
    const user = userEvent.setup();
    render(<ChangePlanDialog subscriptionId="sub_1" currentPlanId="pln_pro" options={options} />);

    await user.click(screen.getByRole('button', { name: 'Trocar de plano' }));
    const dialog = screen.getByRole('dialog', { name: 'Trocar de plano' });

    expect(dialog).toHaveAttribute('open');

    const select = screen.getByRole('combobox', { name: 'Novo plano' });

    expect(screen.queryByRole('option', { name: 'Pro' })).not.toBeInTheDocument();
    await user.selectOptions(select, 'pln_business');
    await user.click(screen.getByRole('button', { name: 'Confirmar troca' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Plano alterado para Business.');
    expect(dialog).not.toHaveAttribute('open');
    const formData = vi.mocked(changePlan).mock.calls[0][1];

    expect(Object.fromEntries(formData)).toEqual({
      subscriptionId: 'sub_1',
      planId: 'pln_business',
    });
  });

  it('asks for a plan before calling the server', async () => {
    const user = userEvent.setup();
    render(<ChangePlanDialog subscriptionId="sub_1" currentPlanId="pln_pro" options={options} />);

    await user.click(screen.getByRole('button', { name: 'Trocar de plano' }));
    await user.click(screen.getByRole('button', { name: 'Confirmar troca' }));

    expect(screen.getByRole('combobox', { name: 'Novo plano' })).toHaveAccessibleDescription(
      'Escolha um plano.',
    );
    expect(changePlan).not.toHaveBeenCalled();
  });

  it('keeps the dialog open when the change fails', async () => {
    vi.mocked(changePlan).mockResolvedValue({ status: 'error', message: 'Tente de novo.' });
    const user = userEvent.setup();
    render(<ChangePlanDialog subscriptionId="sub_1" currentPlanId="pln_pro" options={options} />);

    await user.click(screen.getByRole('button', { name: 'Trocar de plano' }));
    await user.selectOptions(screen.getByRole('combobox'), 'pln_starter');
    await user.click(screen.getByRole('button', { name: 'Confirmar troca' }));

    expect(await screen.findByText('Tente de novo.')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toHaveAttribute('open');
  });
});
