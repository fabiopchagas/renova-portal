import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { cancelSubscription } from '../actions';
import { CancelSubscriptionDialog } from './CancelSubscriptionDialog';

vi.mock('../actions', () => ({ cancelSubscription: vi.fn() }));

async function openDialog() {
  const user = userEvent.setup();
  render(<CancelSubscriptionDialog subscriptionId="sub_1" planName="Pro" />);
  await user.click(screen.getByRole('button', { name: 'Cancelar assinatura' }));
  return { user, dialog: screen.getByRole('dialog', { name: 'Cancelar assinatura' }) };
}

describe('CancelSubscriptionDialog (R18)', () => {
  it.each([
    ['without a reason', ''],
    ['with the chosen reason', 'Encerrou o negócio'],
  ])('cancels %s', async (_name, reason) => {
    vi.mocked(cancelSubscription).mockResolvedValue({ status: 'error', message: 'Falhou.' });
    const { user, dialog } = await openDialog();

    await user.selectOptions(within(dialog).getByRole('combobox', { name: /Motivo/ }), reason);
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar assinatura' }));

    expect(await screen.findByText('Falhou.')).toBeInTheDocument();
    expect(Object.fromEntries(vi.mocked(cancelSubscription).mock.calls[0][1])).toEqual({
      subscriptionId: 'sub_1',
      reason,
    });
  });

  it('closes without cancelling', async () => {
    const { user, dialog } = await openDialog();

    await user.click(within(dialog).getByRole('button', { name: 'Manter assinatura' }));

    expect(dialog).not.toHaveAttribute('open');
    expect(cancelSubscription).not.toHaveBeenCalled();
  });
});
