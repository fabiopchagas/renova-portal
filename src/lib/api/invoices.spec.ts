import { describe, expect, it, vi } from 'vitest';
import { createInvoice, createPage } from '@/tests/factories';
import { api } from '@/tests/mocks/api-client';
import { getInvoice, INVOICES_PAGE_SIZE, listInvoices, payInvoice } from './invoices';

vi.mock('./client', () => import('@/tests/mocks/api-client'));

describe('invoices', () => {
  it('lists the first page of a customer by default (R19)', async () => {
    const page = createPage([createInvoice()]);
    api.GET.mockResolvedValue({ data: page });

    const result = await listInvoices('cus_me');

    expect(result).toEqual(page);
    expect(api.GET).toHaveBeenCalledWith('/v1/invoices', {
      params: { query: { customerId: 'cus_me', page: 1, pageSize: INVOICES_PAGE_SIZE } },
    });
  });

  it('reads and pays one invoice', async () => {
    const options = { params: { path: { id: 'inv_1' } } };
    api.GET.mockResolvedValue({ data: createInvoice() });
    api.POST.mockResolvedValue({ data: createInvoice({ status: 'paid' }) });

    const invoice = await getInvoice('inv_1');
    const paid = await payInvoice('inv_1');

    expect(invoice.status).toBe('overdue');
    expect(paid.status).toBe('paid');
    expect(api.GET).toHaveBeenCalledWith('/v1/invoices/{id}', options);
    expect(api.POST).toHaveBeenCalledWith('/v1/invoices/{id}/pay', options);
  });
});
