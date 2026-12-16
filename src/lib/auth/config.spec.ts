import { describe, expect, it } from 'vitest';
import { safeNextPath } from './config';

describe('safeNextPath', () => {
  it.each(['/account', '/account/invoices?page=2', '/subscribe/pln_pro'])('keeps %s', (path) => {
    expect(safeNextPath(path)).toBe(path);
  });

  it.each([
    'https://evil.example',
    '//evil.example',
    '/\\evil.example',
    'conta',
    '',
    undefined,
    ['/account'],
  ])('falls back to /account for %j (no open redirect)', (value) => {
    expect(safeNextPath(value)).toBe('/account');
  });
});
