import { describe, expect, it, vi } from 'vitest';
import { createCustomer as customer, createPage } from '@/tests/factories';
import { api } from '@/tests/mocks/api-client';
import { createCustomer, findCustomerByEmail, getCustomer } from './customers';

vi.mock('./client', () => import('@/tests/mocks/api-client'));

describe('customers', () => {
  it('reads one customer', async () => {
    api.GET.mockResolvedValue({ data: customer() });

    const result = await getCustomer('cus_me');

    expect(result).toEqual(customer());
    expect(api.GET).toHaveBeenCalledWith('/v1/customers/{id}', {
      params: { path: { id: 'cus_me' } },
    });
  });

  it('finds only the customer with exactly the same e-mail', async () => {
    const match = customer({ email: 'Ana@example.com' });
    const similar = customer({ id: 'cus_other', email: 'mariana@example.com' });
    api.GET.mockResolvedValue({ data: createPage([similar, match]) });

    const found = await findCustomerByEmail(' ANA@example.com ');
    const missing = await findCustomerByEmail('na@example.com');

    expect(found).toEqual(match);
    expect(missing).toBeUndefined();
  });

  it('creates a customer', async () => {
    const input = { name: 'Ana Silva', email: 'ana@example.com', company: null };
    api.POST.mockResolvedValue({ data: customer() });

    await createCustomer(input);

    expect(api.POST).toHaveBeenCalledWith('/v1/customers', { body: input });
  });
});
