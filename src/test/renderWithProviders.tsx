import React from 'react';
import { render, RenderOptions } from '@testing-library/react';
import { ThemeProvider } from 'styled-components';
import { theme } from '../styles/theme';
import { FinanceProvider } from '../context/FinanceContext';
import { FinanceState } from '../types/finance';
import { createInitialFinanceState } from '../data/defaultData';

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialState?: FinanceState;
}

export function renderWithProviders(
  ui: React.ReactElement,
  { initialState = createInitialFinanceState(), ...options }: CustomRenderOptions = {}
) {
  const Wrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <ThemeProvider theme={theme}>
      <FinanceProvider initialState={initialState}>{children}</FinanceProvider>
    </ThemeProvider>
  );

  return render(ui, { wrapper: Wrapper, ...options });
}
