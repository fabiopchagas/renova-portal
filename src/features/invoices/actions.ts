'use server';

import { refresh } from 'next/cache';
import { isApiError } from '@/lib/api/errors';
import { getInvoice, payInvoice as payInvoiceRequest } from '@/lib/api/invoices';
import { verifySession } from '@/lib/auth/session';
import { formatCurrency } from '@/lib/format';
import { errorState, successState, type FormState } from '@/lib/form-state';
import { isPayable } from '@/lib/status';

export async function payInvoice(_prev: FormState, formData: FormData): Promise<FormState> {
  const { customerId } = await verifySession();
  const invoiceId = formData.get('invoiceId');
  if (typeof invoiceId !== 'string' || !invoiceId) return errorState('Fatura não encontrada.');

  try {
    const invoice = await getInvoice(invoiceId);
    if (invoice.customerId !== customerId) return errorState('Fatura não encontrada.');
    if (!isPayable(invoice.status)) return errorState('Esta fatura não está em aberto.');

    await payInvoiceRequest(invoiceId);
    refresh();
    return successState(`Pagamento de ${formatCurrency(invoice.amountCents)} registrado.`);
  } catch (error) {
    if (isApiError(error, 'NOT_FOUND')) return errorState('Fatura não encontrada.');
    return errorState('Não foi possível registrar o pagamento. Tente de novo.');
  }
}
