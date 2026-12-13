import { FinanceState } from '../types/finance';

export const DEFAULT_CATEGORIES = [
  { id: 'cat_moradia', name: 'Moradia', type: 'expense' as const, color: '#f97316', icon: 'home' },
  { id: 'cat_mercado', name: 'Mercado', type: 'expense' as const, color: '#10b981', icon: 'shopping-cart' },
  { id: 'cat_alimentacao', name: 'Alimentação', type: 'expense' as const, color: '#f59e0b', icon: 'utensils' },
  { id: 'cat_transporte', name: 'Transporte', type: 'expense' as const, color: '#3b82f6', icon: 'car' },
  { id: 'cat_contas', name: 'Contas Fixas', type: 'expense' as const, color: '#8b5cf6', icon: 'zap' },
  { id: 'cat_saude', name: 'Saúde', type: 'expense' as const, color: '#ec4899', icon: 'heart' },
  { id: 'cat_lazer', name: 'Lazer', type: 'expense' as const, color: '#06b6d4', icon: 'gamepad' },
  { id: 'cat_educacao', name: 'Educação', type: 'expense' as const, color: '#6366f1', icon: 'book' },
  { id: 'cat_outros_exp', name: 'Outros Gastos', type: 'expense' as const, color: '#64748b', icon: 'tag' },
  { id: 'cat_salario', name: 'Salário', type: 'income' as const, color: '#10b981', icon: 'briefcase' },
  { id: 'cat_freelance', name: 'Freela / Extras', type: 'income' as const, color: '#14b8a6', icon: 'sparkles' },
  { id: 'cat_reembolso', name: 'Reembolso / A Receber', type: 'income' as const, color: '#eab308', icon: 'hand-coins' },
  { id: 'cat_outros_inc', name: 'Outras Receitas', type: 'income' as const, color: '#22c55e', icon: 'plus-circle' },
];

export function createInitialFinanceState(): FinanceState {
  return {
    wallets: [
      {
        id: 'wal_principal',
        name: 'Conta Corrente',
        type: 'checking',
        initialBalance: 0,
        color: '#f97316',
      },
      {
        id: 'wal_carteira',
        name: 'Carteira (Dinheiro)',
        type: 'cash',
        initialBalance: 0,
        color: '#10b981',
      },
    ],
    creditCards: [],
    categories: DEFAULT_CATEGORIES,
    transactions: [],
    budgets: [],
  };
}
