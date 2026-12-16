import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { createInvoice } from '@/tests/factories';
import { payInvoice } from '../actions';
import { InvoiceTable } from './InvoiceTable';

vi.mock('../actions', () => ({ payInvoice: vi.fn() }));

describe('InvoiceTable (R19, R20)', () => {
  it('offers payment only for open and overdue invoices', () => {
    const invoices = [
      createInvoice({ id: 'inv_open', status: 'open' }),
      createInvoice({ id: 'inv_overdue', status: 'overdue' }),
      createInvoice({ id: 'inv_paid', status: 'paid' }),
      createInvoice({ id: 'inv_void', status: 'void' }),
    ];

    render(<InvoiceTable invoices={invoices} caption="Faturas" />);

    const buttons = screen.getAllByRole('button', { name: /^Pagar a fatura/ });

    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
      expect.stringContaining('inv_open'),
      expect.stringContaining('inv_overdue'),
    ]);
  });

  it('pays an invoice and announces the result', async () => {
    vi.mocked(payInvoice).mockResolvedValue({
      status: 'success',
      message: 'Pagamento registrado.',
    });
    const user = userEvent.setup();
    render(<InvoiceTable invoices={[createInvoice()]} caption="Faturas" />);

    await user.click(screen.getByRole('button', { name: /^Pagar a fatura inv_1/ }));

    expect(await screen.findByText('Pagamento registrado.')).toHaveAttribute('role', 'status');
    expect(vi.mocked(payInvoice).mock.calls[0][1].get('invoiceId')).toBe('inv_1');
  });

  it('says when there are no invoices', () => {
    render(<InvoiceTable invoices={[]} caption="Faturas" />);

    expect(screen.getByText('Nenhuma fatura por enquanto.')).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
