import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { WalletsView } from './WalletsView';
import { renderWithProviders } from '../test/renderWithProviders';

describe('WalletsView', () => {
  it('inicia sem carteira de reserva e permite cadastrar uma nova carteira', async () => {
    const user = userEvent.setup();
    renderWithProviders(<WalletsView />);

    expect(screen.queryByText(/Reserva de Emergência/i)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/Nome da Conta/i), 'Banco Inter');
    await user.click(screen.getByRole('button', { name: /Adicionar Carteira/i }));

    expect(screen.getByText('Banco Inter')).toBeInTheDocument();
  });
});
