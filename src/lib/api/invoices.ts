import 'server-only';
import { api, request } from './client';
import type { Invoice, Page } from './types';

export const INVOICES_PAGE_SIZE = 10;

export function listInvoices(
  customerId: string,
  page = 1,
  pageSize = INVOICES_PAGE_SIZE,
): Promise<Page<Invoice>> {
  return request(api.GET('/v1/invoices', { params: { query: { customerId, page, pageSize } } }));
}

export function getInvoice(id: string): Promise<Invoice> {
  return request(api.GET('/v1/invoices/{id}', { params: { path: { id } } }));
}

export function payInvoice(id: string): Promise<Invoice> {
  return request(api.POST('/v1/invoices/{id}/pay', { params: { path: { id } } }));
}
