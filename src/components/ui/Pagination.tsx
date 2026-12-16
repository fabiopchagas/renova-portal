import type { Route } from 'next';
import Link from 'next/link';
import styles from './Pagination.module.css';

interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  hrefFor: (page: number) => Route;
  label?: string;
}

export function pageWindow(page: number, totalPages: number): (number | 'gap')[] {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((n) => n >= 1 && n <= totalPages).sort((a, b) => a - b);
  return sorted.flatMap((n, index) =>
    index > 0 && n - sorted[index - 1] > 1 ? (['gap', n] as const) : [n],
  );
}

export function Pagination({
  page,
  totalPages,
  total,
  hrefFor,
  label = 'Paginação',
}: PaginationProps) {
  if (totalPages <= 1) return null;

  return (
    <nav className={styles.pagination} aria-label={label}>
      <span>
        Página {page} de {totalPages} · {total} itens
      </span>
      <ul className={styles.list}>
        <li>
          {page > 1 ? (
            <Link className={styles.link} href={hrefFor(page - 1)} rel="prev">
              Anterior
            </Link>
          ) : (
            <span className={`${styles.link} ${styles.disabled}`} aria-hidden="true">
              Anterior
            </span>
          )}
        </li>
        {pageWindow(page, totalPages).map((item, index) =>
          item === 'gap' ? (
            <li
              key={`gap-${index}`}
              aria-hidden="true"
              className={`${styles.link} ${styles.disabled}`}
            >
              …
            </li>
          ) : (
            <li key={item}>
              <Link
                className={styles.link}
                href={hrefFor(item)}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Página ${item}`}
              >
                {item}
              </Link>
            </li>
          ),
        )}
        <li>
          {page < totalPages ? (
            <Link className={styles.link} href={hrefFor(page + 1)} rel="next">
              Próxima
            </Link>
          ) : (
            <span className={`${styles.link} ${styles.disabled}`} aria-hidden="true">
              Próxima
            </span>
          )}
        </li>
      </ul>
    </nav>
  );
}
