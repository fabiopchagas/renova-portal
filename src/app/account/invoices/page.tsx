import type { Metadata, Route } from 'next';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import styles from '../account.module.css';
import { InvoiceTable } from '@/features/invoices/components/InvoiceTable';
import tableStyles from '@/features/invoices/components/InvoiceTable.module.css';
import { Card } from '@/components/ui/Card';
import { Pagination } from '@/components/ui/Pagination';
import { listInvoices } from '@/lib/api/invoices';
import { verifySession } from '@/lib/auth/session';
import { parsePage } from '@/lib/pagination';

export const metadata: Metadata = { title: 'Faturas' };

const hrefFor = (page: number) =>
  (page === 1 ? '/account/invoices' : `/account/invoices?page=${page}`) as Route;

async function InvoicesList({
  searchParams,
}: Pick<PageProps<'/account/invoices'>, 'searchParams'>) {
  const { customerId } = await verifySession();
  const page = parsePage((await searchParams).page);
  const { data, meta } = await listInvoices(customerId, page);

  if (meta.totalPages > 0 && page > meta.totalPages) redirect(hrefFor(meta.totalPages));

  return (
    <Card title="Faturas" flush>
      <InvoiceTable invoices={data} caption={`Faturas, página ${page}`} />
      {meta.totalPages > 1 && (
        <div className={tableStyles.footer}>
          <Pagination
            page={page}
            totalPages={meta.totalPages}
            total={meta.total}
            hrefFor={hrefFor}
            label="Páginas de faturas"
          />
        </div>
      )}
    </Card>
  );
}

export default function InvoicesPage({ searchParams }: PageProps<'/account/invoices'>) {
  return (
    <Suspense
      fallback={<div className={styles.skeleton} style={{ height: '30rem' }} aria-busy="true" />}
    >
      <InvoicesList searchParams={searchParams} />
    </Suspense>
  );
}
