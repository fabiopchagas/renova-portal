import type { Invoice } from '@/lib/api/types';
import { formatCurrency, formatShortDate } from '@/lib/format';
import { INVOICE_STATUS, isPayable } from '@/lib/status';
import { Badge } from '@/components/ui/Badge';
import styles from './InvoiceTable.module.css';
import { PayInvoiceButton } from './PayInvoiceButton';

export function InvoiceTable({ invoices, caption }: { invoices: Invoice[]; caption: string }) {
  if (!invoices.length) {
    return <p className={styles.empty}>Nenhuma fatura por enquanto.</p>;
  }

  return (
    <div
      className={styles.scroller}
      tabIndex={0}
      role="region"
      aria-label={`Tabela de ${caption.toLowerCase()}`}
    >
      <table className={styles.table}>
        <caption className="visually-hidden">{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Fatura</th>
            <th scope="col">Emissão</th>
            <th scope="col">Vencimento</th>
            <th scope="col" className={styles.end}>
              Valor
            </th>
            <th scope="col">Status</th>
            <th scope="col" className={styles.end}>
              <span className="visually-hidden">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => {
            const status = INVOICE_STATUS[invoice.status];
            return (
              <tr key={invoice.id}>
                <td className={styles.mono}>{invoice.id}</td>
                <td>{formatShortDate(invoice.issuedAt)}</td>
                <td>{formatShortDate(invoice.dueAt)}</td>
                <td className={styles.end}>{formatCurrency(invoice.amountCents)}</td>
                <td>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </td>
                <td className={styles.end}>
                  {isPayable(invoice.status) && (
                    <PayInvoiceButton
                      invoiceId={invoice.id}
                      label={`Pagar a fatura ${invoice.id}, de ${formatCurrency(invoice.amountCents)}`}
                    />
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
