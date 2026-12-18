import { describe, expect, it } from 'vitest';
import {
  buildConsolidatedInvoices,
  getCardInvoiceTransactions,
  getInvoiceDueDate,
  getInvoiceMonthForTransaction,
} from './invoice';
import { CreditCard, Transaction } from '../types/finance';

const nubankCard: CreditCard = {
  id: 'card_nubank',
  name: 'Nubank',
  limit: 5000,
  closingDay: 18,
  dueDay: 25,
  color: '#8b5cf6',
  walletId: 'wal_principal',
};

describe('invoice utils', () => {
  it('coloca compra até o dia de fechamento na fatura do mês atual e após o fechamento no mês seguinte', () => {
    expect(getInvoiceMonthForTransaction('2026-12-17', nubankCard)).toBe('2026-12');
    expect(getInvoiceMonthForTransaction('2026-12-18', nubankCard)).toBe('2026-12');
    expect(getInvoiceMonthForTransaction('2026-12-19', nubankCard)).toBe('2027-01');
  });

  it('calcula data de vencimento corretamente inclusive quando dueDay < closingDay', () => {
    expect(getInvoiceDueDate('2026-12', nubankCard)).toBe('2026-12-25');
    expect(getInvoiceDueDate('2026-12', { closingDay: 25, dueDay: 5 })).toBe('2027-01-05');
  });

  it('agrupa lançamentos na mesma fatura consolidada', () => {
    const txs: Transaction[] = [
      {
        id: 't1',
        description: 'Mercado',
        amount: 200,
        type: 'expense',
        status: 'pending',
        date: '2026-12-10',
        categoryId: 'cat_mercado',
        walletId: 'wal_principal',
        creditCardId: 'card_nubank',
        paymentMethod: 'credit',
        createdAt: '2026-12-10',
      },
      {
        id: 't2',
        description: 'Farmácia',
        amount: 80,
        type: 'expense',
        status: 'pending',
        date: '2026-12-18',
        categoryId: 'cat_saude',
        walletId: 'wal_principal',
        creditCardId: 'card_nubank',
        paymentMethod: 'credit',
        createdAt: '2026-12-18',
      },
      {
        id: 't3',
        description: 'Restaurante pós fechamento',
        amount: 120,
        type: 'expense',
        status: 'pending',
        date: '2026-12-19',
        categoryId: 'cat_alimentacao',
        walletId: 'wal_principal',
        creditCardId: 'card_nubank',
        paymentMethod: 'credit',
        createdAt: '2026-12-19',
      },
    ];

    const decTxs = getCardInvoiceTransactions(txs, nubankCard, '2026-12');
    expect(decTxs).toHaveLength(2);

    const invoices = buildConsolidatedInvoices(txs, [nubankCard]);
    expect(invoices).toHaveLength(2);
    expect(invoices[0].invoiceMonth).toBe('2026-12');
    expect(invoices[0].totalAmount).toBe(280);
    expect(invoices[1].invoiceMonth).toBe('2027-01');
    expect(invoices[1].totalAmount).toBe(120);
  });
});
