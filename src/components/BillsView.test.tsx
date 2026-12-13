import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { BillsView } from './BillsView';
import { renderWithProviders } from '../test/renderWithProviders';
import { createInitialFinanceState } from '../data/defaultData';
import { getCurrentMonthKey } from '../utils/format';

describe('BillsView', () => {
  it('exibe contas a pagar e a receber e permite alternar filtros', async () => {
    const user = userEvent.setup();
    const month = getCurrentMonthKey();
    const state = {
      ...createInitialFinanceState(),
      transactions: [
        {
          id: 'tx_pay',
          description: 'Conta de Energia Elétrica',
          amount: 245,
          type: 'expense' as const,
          status: 'pending' as const,
          date: `${month}-18`,
          categoryId: 'cat_contas',
          walletId: 'wal_principal',
          paymentMethod: 'boleto' as const,
          createdAt: `${month}-01`,
        },
        {
          id: 'tx_rec',
          description: 'Consultoria / Projeto Extra',
          amount: 950,
          type: 'income' as const,
          status: 'pending' as const,
          date: `${month}-22`,
          categoryId: 'cat_freelance',
          walletId: 'wal_principal',
          paymentMethod: 'pix' as const,
          createdAt: `${month}-01`,
        },
      ],
    };

    renderWithProviders(<BillsView />, { initialState: state });

    expect(screen.getByText('Total a Pagar')).toBeInTheDocument();
    expect(screen.getByText('Total a Receber')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'A Receber' }));
    expect(screen.getByText(/Consultoria \/ Projeto Extra/i)).toBeInTheDocument();
    expect(screen.queryByText(/Conta de Energia Elétrica/i)).not.toBeInTheDocument();
  });
});
