import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { BudgetsView } from './BudgetsView';
import { renderWithProviders } from '../test/renderWithProviders';

describe('BudgetsView', () => {
  it('exibe orçamentos do mês e permite salvar nova meta', async () => {
    const user = userEvent.setup();
    renderWithProviders(<BudgetsView />);

    expect(screen.getByText(/Definir \/ Atualizar Orçamento Mensal/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Limite Mensal/i), '1500');
    await user.click(screen.getByRole('button', { name: /Salvar Meta/i }));

    expect(screen.getByText(/R\$\s*1\.500,00/)).toBeInTheDocument();
  });
});
