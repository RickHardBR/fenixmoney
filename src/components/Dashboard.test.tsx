import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Dashboard } from './Dashboard';
import { renderWithProviders } from '../test/renderWithProviders';

describe('Dashboard', () => {
  it('exibe os indicadores principais e contas próximas', () => {
    renderWithProviders(<Dashboard onNavigateBills={vi.fn()} />);

    expect(screen.getByText('Saldo Atual')).toBeInTheDocument();
    expect(screen.getByText('Receitas do Mês')).toBeInTheDocument();
    expect(screen.getByText('Despesas do Mês')).toBeInTheDocument();
    expect(screen.getByText('Saldo Previsto')).toBeInTheDocument();
    expect(screen.getByText('Livre para Gastar')).toBeInTheDocument();
    expect(screen.getByText(/Próximas Contas a Pagar e a Receber/i)).toBeInTheDocument();
  });
});
