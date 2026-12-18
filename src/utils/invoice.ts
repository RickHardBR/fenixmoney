import { CreditCard, Transaction } from '../types/finance';
import { shiftMonthKey } from './format';

/**
 * Calcula o mês da fatura (YYYY-MM) ao qual um lançamento de cartão pertence,
 * considerando o dia de fechamento do cartão.
 * - Compras até o dia de fechamento (<= closingDay) entram na fatura do mês atual.
 * - Compras após o dia de fechamento (> closingDay) entram na fatura do mês seguinte.
 */
export function getInvoiceMonthForTransaction(
  dateStr: string,
  card: Pick<CreditCard, 'closingDay'>
): string {
  const [yearStr, monthStr, dayStr] = dateStr.split('-');
  const txMonth = `${yearStr}-${monthStr}`;
  const day = Number(dayStr);

  if (Number.isNaN(day)) return txMonth;
  return day > card.closingDay ? shiftMonthKey(txMonth, 1) : txMonth;
}

/**
 * Calcula a data de vencimento (YYYY-MM-DD) de uma fatura (invoiceMonth).
 * Se dueDay < closingDay (ex.: fecha dia 25 e vence dia 5), o vencimento cai no mês seguinte.
 */
export function getInvoiceDueDate(
  invoiceMonth: string,
  card: Pick<CreditCard, 'closingDay' | 'dueDay'>
): string {
  const targetMonth =
    card.dueDay < card.closingDay ? shiftMonthKey(invoiceMonth, 1) : invoiceMonth;
  const [year, month] = targetMonth.split('-').map(Number);
  const lastDay = new Date(year, month, 0).getDate();
  const clampedDay = Math.min(card.dueDay, lastDay);
  return `${targetMonth}-${String(clampedDay).padStart(2, '0')}`;
}

/**
 * Retorna todos os lançamentos pertencentes à fatura de um cartão em um determinado mês (YYYY-MM).
 */
export function getCardInvoiceTransactions(
  transactions: Transaction[],
  card: CreditCard,
  invoiceMonth: string
): Transaction[] {
  return transactions
    .filter(
      (tx) =>
        tx.creditCardId === card.id &&
        getInvoiceMonthForTransaction(tx.date, card) === invoiceMonth
    )
    .sort((a, b) => b.date.localeCompare(a.date));
}

export interface ConsolidatedInvoice {
  id: string;
  card: CreditCard;
  invoiceMonth: string;
  dueDate: string;
  transactions: Transaction[];
  totalAmount: number;
  pendingAmount: number;
  status: 'paid' | 'pending';
}

/**
 * Agrupa lançamentos de cartão de crédito por (cardId + invoiceMonth) para exibição consolidada.
 */
export function buildConsolidatedInvoices(
  transactions: Transaction[],
  creditCards: CreditCard[]
): ConsolidatedInvoice[] {
  const map = new Map<string, ConsolidatedInvoice>();

  transactions.forEach((tx) => {
    if (!tx.creditCardId) return;
    const card = creditCards.find((c) => c.id === tx.creditCardId);
    if (!card) return;

    const invoiceMonth = getInvoiceMonthForTransaction(tx.date, card);
    const key = `${card.id}:${invoiceMonth}`;
    const existing = map.get(key);

    if (existing) {
      existing.transactions.push(tx);
      existing.totalAmount += tx.amount;
      if (tx.status === 'pending') {
        existing.pendingAmount += tx.amount;
        existing.status = 'pending';
      }
    } else {
      map.set(key, {
        id: key,
        card,
        invoiceMonth,
        dueDate: getInvoiceDueDate(invoiceMonth, card),
        transactions: [tx],
        totalAmount: tx.amount,
        pendingAmount: tx.status === 'pending' ? tx.amount : 0,
        status: tx.status === 'pending' ? 'pending' : 'paid',
      });
    }
  });

  return Array.from(map.values()).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}
