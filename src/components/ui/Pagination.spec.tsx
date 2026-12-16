import type { Route } from 'next';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Pagination, pageWindow } from './Pagination';

describe('pageWindow', () => {
  it.each([
    [1, 1, [1]],
    [1, 3, [1, 2, 3]],
    [5, 12, [1, 'gap', 4, 5, 6, 'gap', 12]],
    [2, 12, [1, 2, 3, 'gap', 12]],
  ] as const)('page %i of %i', (page, total, expected) => {
    expect(pageWindow(page, total)).toEqual(expected);
  });
});

describe('Pagination (R19)', () => {
  const hrefFor = (page: number) => `/account/invoices?page=${page}` as Route;

  it('marks the current page and links to the neighbours', () => {
    render(<Pagination page={2} totalPages={3} total={25} hrefFor={hrefFor} />);

    expect(screen.getByRole('link', { name: 'Página 2' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Anterior' })).toHaveAttribute(
      'href',
      '/account/invoices?page=1',
    );
    expect(screen.getByRole('link', { name: 'Próxima' })).toHaveAttribute(
      'href',
      '/account/invoices?page=3',
    );
  });

  it('renders nothing for a single page', () => {
    const { container } = render(
      <Pagination page={1} totalPages={1} total={3} hrefFor={hrefFor} />,
    );

    expect(container).toBeEmptyDOMElement();
  });
});
