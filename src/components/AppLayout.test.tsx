import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AppLayout } from './AppLayout';
import { renderWithProviders } from '../test/renderWithProviders';

describe('AppLayout', () => {
  it('renderiza a marca FenixMoney, dispara novo lançamento e abre menu mobile', async () => {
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

    expect(screen.getAllByText(/Fenix/i).length).toBeGreaterThan(0);
    expect(screen.getByText('Conteúdo de Teste')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Novo Lançamento$/i }));
    expect(onOpenNewTransaction).toHaveBeenCalledTimes(1);

    const mobileMenuButton = screen.getByRole('button', {
      name: /Abrir menu da conta/i,
      hidden: true,
    });
    fireEvent.click(mobileMenuButton);
    expect(screen.getByRole('button', { name: /Fechar menu/i })).toBeInTheDocument();
  });
});
