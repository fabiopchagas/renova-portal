const LOCALE = 'pt-BR';
const TIME_ZONE = 'America/Sao_Paulo';

const currency = new Intl.NumberFormat(LOCALE, { style: 'currency', currency: 'BRL' });
const date = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long', timeZone: TIME_ZONE });
const shortDate = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'short', timeZone: TIME_ZONE });

export const formatCurrency = (cents: number) => currency.format(cents / 100);

export const formatDate = (iso: string | null | undefined) =>
  iso ? date.format(new Date(iso)) : '—';

export const formatShortDate = (iso: string | null | undefined) =>
  iso ? shortDate.format(new Date(iso)) : '—';

export const monthlyCents = (plan: { priceCents: number; interval: 'month' | 'year' }) =>
  plan.interval === 'year' ? Math.round(plan.priceCents / 12) : plan.priceCents;
