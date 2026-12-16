import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Dialog } from './Dialog';

describe('Dialog', () => {
  it('opens and closes with the prop', () => {
    const { rerender } = render(
      <Dialog open onClose={vi.fn()} title="Aviso">
        Texto
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Aviso' });
    expect(dialog).toHaveAttribute('open');

    rerender(
      <Dialog open={false} onClose={vi.fn()} title="Aviso">
        Texto
      </Dialog>,
    );

    expect(dialog).not.toHaveAttribute('open');
  });

  it('asks to close on Escape and on the close button', async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <Dialog open onClose={onClose} title="Aviso">
        Texto
      </Dialog>,
    );

    fireEvent(screen.getByRole('dialog'), new Event('cancel', { cancelable: true }));
    await user.click(screen.getByRole('button', { name: 'Fechar' }));

    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
