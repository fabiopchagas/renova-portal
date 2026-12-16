import { describe, expect, it } from 'vitest';
import { normalizeSpaces } from '@/tests/helpers/text';
import { formatCurrency, formatDate, formatShortDate, monthlyCents } from './format';
import { parsePage } from './pagination';

describe('format', () => {
  it('formats cents as BRL', () => {
    expect(normalizeSpaces(formatCurrency(149_000))).toBe('R$ 1.490,00');
  });

  it('formats dates in the São Paulo time zone', () => {
    expect(formatShortDate('2026-12-01T02:00:00.000Z')).toBe('30/11/2026');
    expect(formatDate('2026-12-05T12:00:00.000Z')).toBe('5 de dezembro de 2026');
    expect(formatDate(null)).toBe('—');
  });

  it('shows annual plans per month (R8)', () => {
    expect(monthlyCents({ priceCents: 149_000, interval: 'year' })).toBe(12_417);
    expect(monthlyCents({ priceCents: 14_900, interval: 'month' })).toBe(14_900);
  });
});

describe('parsePage (R19)', () => {
  it.each([
    ['3', 3],
    [['2', '5'], 2],
    [undefined, 1],
    ['0', 1],
    ['-2', 1],
    ['1.5', 1],
    ['abc', 1],
  ] as const)('%j → %i', (raw, page) => {
    expect(parsePage(raw as string | string[] | undefined)).toBe(page);
  });
});
