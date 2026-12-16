import 'server-only';
import { api, request } from './client';
import type { CreateCustomerInput, Customer } from './types';

export function getCustomer(id: string): Promise<Customer> {
  return request(api.GET('/v1/customers/{id}', { params: { path: { id } } }));
}

export async function findCustomerByEmail(email: string): Promise<Customer | undefined> {
  const normalized = email.trim().toLowerCase();
  const { data } = await request(
    api.GET('/v1/customers', {
      params: { query: { search: normalized, page: 1, pageSize: 100 } },
    }),
  );
  return data.find((customer) => customer.email.toLowerCase() === normalized);
}

export function createCustomer(input: CreateCustomerInput): Promise<Customer> {
  return request(api.POST('/v1/customers', { body: input }));
}
