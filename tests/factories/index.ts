import type { Customer, Invoice, Page, Plan, Subscription } from '@/lib/api/types';

const CUSTOMER_SUMMARY = { id: 'cus_me', name: 'Ana Silva', email: 'ana@example.com' };

export const createCustomer = (overrides: Partial<Customer> = {}): Customer => ({
  ...CUSTOMER_SUMMARY,
  company: null,
  status: 'active',
  createdAt: '2026-03-10T12:00:00.000Z',
  ...overrides,
});

export const createPlan = (overrides: Partial<Plan> = {}): Plan => ({
  id: 'pln_pro',
  name: 'Pro',
  description: 'Para times',
  interval: 'month',
  priceCents: 14_900,
  currency: 'BRL',
  features: ['Relatórios'],
  active: true,
  createdAt: '2026-01-05T12:00:00.000Z',
  ...overrides,
});

export const createSubscription = (overrides: Partial<Subscription> = {}): Subscription => ({
  id: 'sub_1',
  customerId: CUSTOMER_SUMMARY.id,
  customer: CUSTOMER_SUMMARY,
  planId: 'pln_pro',
  status: 'active',
  startedAt: '2026-08-01T12:00:00.000Z',
  trialEndsAt: null,
  currentPeriodEnd: '2026-12-17T12:00:00.000Z',
  canceledAt: null,
  cancelReason: null,
  ...overrides,
});

export const createInvoice = (overrides: Partial<Invoice> = {}): Invoice => ({
  id: 'inv_1',
  subscriptionId: 'sub_1',
  customerId: CUSTOMER_SUMMARY.id,
  customer: CUSTOMER_SUMMARY,
  amountCents: 4_900,
  currency: 'BRL',
  status: 'overdue',
  issuedAt: '2026-11-17T12:00:00.000Z',
  dueAt: '2026-11-24T12:00:00.000Z',
  paidAt: null,
  ...overrides,
});

export const createPage = <T>(data: T[], meta: Partial<Page<T>['meta']> = {}): Page<T> => ({
  data,
  meta: { page: 1, pageSize: 10, total: data.length, totalPages: 1, ...meta },
});
