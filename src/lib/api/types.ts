import type { components } from './schema';

type Schemas = components['schemas'];

export type Plan = Schemas['Plan'];
export type PlanInterval = Plan['interval'];
export type Customer = Schemas['Customer'];
export type Subscription = Schemas['SubscriptionResponseDto'];
export type SubscriptionStatus = Subscription['status'];
export type Invoice = Schemas['InvoiceResponseDto'];
export type InvoiceStatus = Invoice['status'];
export type PageMeta = Schemas['PageMetaDto'];
export type CreateCustomerInput = Schemas['CreateCustomerDto'];

export interface Page<T> {
  data: T[];
  meta: PageMeta;
}
