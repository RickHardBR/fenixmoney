import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TransactionModal } from './TransactionModal';
import { renderWithProviders } from '../test/renderWithProviders';

describe('TransactionModal', () => {
  it('permite preencher e salvar um novo lançamento', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    renderWithProviders(<TransactionModal isOpen={true} onClose={onClose} />);

    await user.type(screen.getByLabelText(/Descrição/i), 'Compra Padaria');
    await user.type(screen.getByLabelText(/Valor Total/i), '45.50');
    await user.click(screen.getByRole('button', { name: /Salvar Lançamento/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
