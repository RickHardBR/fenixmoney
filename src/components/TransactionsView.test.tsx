import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TransactionsView } from './TransactionsView';
import { renderWithProviders } from '../test/renderWithProviders';
import { createInitialFinanceState } from '../data/defaultData';
import { getCurrentMonthKey } from '../utils/format';

describe('TransactionsView', () => {
  it('lista lançamentos do mês e permite filtrar por texto', async () => {
    const user = userEvent.setup();
    const month = getCurrentMonthKey();
    const state = {
      ...createInitialFinanceState(),
      transactions: [
        {
          id: 'tx_1',
          description: 'Aluguel Residencial',
          amount: 1650,
          type: 'expense' as const,
          status: 'paid' as const,
          date: `${month}-08`,
          categoryId: 'cat_moradia',
          walletId: 'wal_principal',
          paymentMethod: 'pix' as const,
          createdAt: `${month}-01`,
        },
        {
          id: 'tx_2',
          description: 'Supermercado do Mês',
          amount: 540,
          type: 'expense' as const,
          status: 'paid' as const,
          date: `${month}-10`,
          categoryId: 'cat_mercado',
          walletId: 'wal_principal',
          paymentMethod: 'debit' as const,
          createdAt: `${month}-01`,
        },
      ],
    };

    renderWithProviders(<TransactionsView />, { initialState: state });

    expect(screen.getByText(/Aluguel Residencial/i)).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Buscar descrição ou pessoa/i);
    await user.type(searchInput, 'Supermercado');

    expect(screen.getByText(/Supermercado do Mês/i)).toBeInTheDocument();
    expect(screen.queryByText(/Aluguel Residencial/i)).not.toBeInTheDocument();
  });
});
