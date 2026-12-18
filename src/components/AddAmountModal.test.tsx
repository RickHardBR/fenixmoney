import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AddAmountModal } from './AddAmountModal';
import { renderWithProviders } from '../test/renderWithProviders';
import { Transaction } from '../types/finance';

const sampleTx: Transaction = {
  id: 'tx_1',
  description: 'Fatura Nubank',
  amount: 500,
  type: 'expense',
  status: 'pending',
  date: '2026-12-18',
  categoryId: 'cat_outros_exp',
  walletId: 'wal_principal',
  paymentMethod: 'boleto',
  createdAt: '2026-12-10',
};

describe('AddAmountModal', () => {
  it('calcula prévia do novo total e permite somar valor ao lançamento', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithProviders(<AddAmountModal transaction={sampleTx} onClose={onClose} />);

    await user.type(screen.getByLabelText(/Valor a Acrescentar/i), '85.50');
    expect(screen.getByText(/R\$\s*585,50/)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Motivo/i), 'Farmácia');
    await user.click(screen.getByRole('button', { name: /Somar ao Valor/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
