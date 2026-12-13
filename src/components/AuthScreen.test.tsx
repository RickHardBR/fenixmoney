import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AuthScreen } from './AuthScreen';
import { renderWithProviders } from '../test/renderWithProviders';

describe('AuthScreen', () => {
  it('renderiza formulário de login, alterna para cadastro e oferece modo local', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AuthScreen />);

    expect(screen.getByRole('button', { name: /Entrar na FenixMoney/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continuar no Modo Local/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Criar Conta' }));
    expect(screen.getByRole('button', { name: /Criar Conta no Supabase/i })).toBeInTheDocument();
  });
});
