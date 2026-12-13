import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AppLayout } from './AppLayout';
import { renderWithProviders } from '../test/renderWithProviders';

describe('AppLayout', () => {
  it('renderiza a marca FenixMoney e dispara ação de novo lançamento', async () => {
    const user = userEvent.setup();
    const onSelectTab = vi.fn();
    const onOpenNewTransaction = vi.fn();

    renderWithProviders(
      <AppLayout
        activeTab="dashboard"
        onSelectTab={onSelectTab}
        onOpenNewTransaction={onOpenNewTransaction}
      >
        <div>Conteúdo de Teste</div>
      </AppLayout>
    );

    expect(screen.getByText(/Fenix/i)).toBeInTheDocument();
    expect(screen.getByText('Conteúdo de Teste')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Novo Lançamento/i }));
    expect(onOpenNewTransaction).toHaveBeenCalledTimes(1);
  });
});
