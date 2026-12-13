import { beforeEach, describe, expect, it } from 'vitest';
import { localFinanceRepository } from './storage';
import { DEFAULT_CATEGORIES } from '../data/defaultData';

describe('localFinanceRepository (migração v1 -> v2)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('preserva lançamentos oficiais da v1, remove carteira reserva sem uso e zera orçamentos de exemplo', () => {
    const legacyState = {
      wallets: [
        { id: 'wal_principal', name: 'Conta Corrente', type: 'checking', initialBalance: 2450, color: '#f97316' },
        { id: 'wal_carteira', name: 'Carteira (Dinheiro)', type: 'cash', initialBalance: 320, color: '#10b981' },
        { id: 'wal_reserva', name: 'Reserva de Emergência', type: 'savings', initialBalance: 5800, color: '#3b82f6' },
      ],
      creditCards: [],
      categories: DEFAULT_CATEGORIES,
      transactions: [
        {
          id: 'tx_oficial_1',
          description: 'Mercado Oficial',
          amount: 210,
          type: 'expense',
          status: 'paid',
          date: '2026-12-13',
          categoryId: 'cat_mercado',
          walletId: 'wal_principal',
          paymentMethod: 'pix',
          createdAt: '2026-12-13',
        },
      ],
      budgets: [
        { id: 'bud_1', categoryId: 'cat_mercado', month: '2026-12', limit: 1200 },
      ],
    };

    window.localStorage.setItem('fenixmoney:finance-state:v1', JSON.stringify(legacyState));

    const loaded = localFinanceRepository.load();

    expect(loaded.transactions).toHaveLength(1);
    expect(loaded.transactions[0].description).toBe('Mercado Oficial');
    expect(loaded.wallets.some((w) => w.id === 'wal_reserva')).toBe(false);
    expect(loaded.wallets.find((w) => w.id === 'wal_principal')?.initialBalance).toBe(0);
    expect(loaded.budgets).toHaveLength(0);
    // Mantém v1 como cópia de segurança
    expect(window.localStorage.getItem('fenixmoney:finance-state:v1')).not.toBeNull();
  });
});
