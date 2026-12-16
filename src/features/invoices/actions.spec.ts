import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/lib/api/errors';
import * as invoices from '@/lib/api/invoices';
import * as session from '@/lib/auth/session';
import { idleState } from '@/lib/form-state';
import { createInvoice as invoice } from '@/tests/factories';
import { createFormData } from '@/tests/helpers/form-data';
import { normalizeSpaces } from '@/tests/helpers/text';
import { payInvoice } from './actions';

vi.mock('@/lib/api/invoices');
vi.mock('@/lib/auth/session');
vi.mock('next/cache', () => ({ refresh: vi.fn() }));

const form = (invoiceId: string) => createFormData({ invoiceId });

beforeEach(() => {
  vi.mocked(session.verifySession).mockResolvedValue({ customerId: 'cus_me', expiresAt: 0 });
});

describe('payInvoice (R20)', () => {
  it('needs an invoice', async () => {
    const state = await payInvoice(idleState, form(''));

    expect(state.message).toBe('Fatura não encontrada.');
    expect(invoices.getInvoice).not.toHaveBeenCalled();
  });

  it.each([
    [new ApiError(404, 'NOT_FOUND', 'Not found'), 'Fatura não encontrada.'],
    [ApiError.network(), 'Não foi possível registrar o pagamento. Tente de novo.'],
  ])('explains the API failure %s', async (error, message) => {
    vi.mocked(invoices.getInvoice).mockRejectedValue(error);

    const state = await payInvoice(idleState, form('inv_1'));

    expect(state).toEqual({ status: 'error', message });
  });

  it('pays an overdue invoice of the signed-in customer', async () => {
    vi.mocked(invoices.getInvoice).mockResolvedValue(invoice());

    const state = await payInvoice(idleState, form('inv_1'));

    expect(invoices.payInvoice).toHaveBeenCalledWith('inv_1');
    expect(state.status).toBe('success');
    expect(normalizeSpaces(state.message)).toBe('Pagamento de R$ 49,00 registrado.');
  });

  it("never pays another customer's invoice", async () => {
    vi.mocked(invoices.getInvoice).mockResolvedValue(invoice({ customerId: 'cus_other' }));

    const state = await payInvoice(idleState, form('inv_1'));

    expect(state.message).toBe('Fatura não encontrada.');
    expect(invoices.payInvoice).not.toHaveBeenCalled();
  });

  it('does not pay an invoice that is already paid', async () => {
    vi.mocked(invoices.getInvoice).mockResolvedValue(invoice({ status: 'paid' }));

    const state = await payInvoice(idleState, form('inv_1'));

    expect(state.message).toBe('Esta fatura não está em aberto.');
  });
});
