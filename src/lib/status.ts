import type { InvoiceStatus, PlanInterval, SubscriptionStatus } from './api/types';

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

interface StatusDisplay {
  label: string;
  tone: Tone;
}

export const SUBSCRIPTION_STATUS: Record<SubscriptionStatus, StatusDisplay> = {
  trialing: { label: 'Em teste', tone: 'info' },
  active: { label: 'Ativa', tone: 'success' },
  past_due: { label: 'Pagamento pendente', tone: 'warning' },
  canceled: { label: 'Cancelada', tone: 'neutral' },
};

export const INVOICE_STATUS: Record<InvoiceStatus, StatusDisplay> = {
  open: { label: 'Em aberto', tone: 'info' },
  paid: { label: 'Paga', tone: 'success' },
  overdue: { label: 'Vencida', tone: 'danger' },
  void: { label: 'Anulada', tone: 'neutral' },
};

export const INTERVAL: Record<PlanInterval, { label: string; suffix: string }> = {
  month: { label: 'Mensal', suffix: '/mês' },
  year: { label: 'Anual', suffix: '/ano' },
};

export const isPayable = (status: InvoiceStatus) => status === 'open' || status === 'overdue';

export const isOpenSubscription = (status: SubscriptionStatus) => status !== 'canceled';
