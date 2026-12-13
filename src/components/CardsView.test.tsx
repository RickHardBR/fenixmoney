import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CardsView } from './CardsView';
import { renderWithProviders } from '../test/renderWithProviders';

describe('CardsView', () => {
  it('inicia sem cartões e permite cadastrar um novo cartão', async () => {
    const user = userEvent.setup();
    renderWithProviders(<CardsView />);

    expect(screen.getByText(/Nenhum cartão cadastrado ainda/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Nome do Cartão/i), 'Cartão Viagem');
    await user.click(screen.getByRole('button', { name: /Salvar Cartão/i }));

    expect(screen.getByText('Cartão Viagem')).toBeInTheDocument();
  });
});
