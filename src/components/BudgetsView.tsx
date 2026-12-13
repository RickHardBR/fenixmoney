import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/format';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  FormField,
  FormGrid,
  Input,
  Label,
  SectionHeader,
  SectionTitle,
  Select,
} from './ui/Primitives';

const BudgetList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
`;

const BudgetRow = styled(Card)`
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const Track = styled.div`
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.bg};
  overflow: hidden;
`;

const Fill = styled.div<{ $percent: number; $status: 'ok' | 'warn' | 'over' }>`
  height: 100%;
  width: ${({ $percent }) => Math.min(100, $percent)}%;
  border-radius: 999px;
  background: ${({ $status, theme }) => {
    if ($status === 'over') return theme.colors.expense;
    if ($status === 'warn') return theme.colors.warning;
    return theme.colors.income;
  }};
  transition: width 0.25s ease;
`;

export const BudgetsView: React.FC = () => {
  const { state, selectedMonth, upsertBudget, deleteBudget } = useFinance();

  const expenseCategories = useMemo(
    () => state.categories.filter((c) => c.type === 'expense'),
    [state.categories]
  );

  const [categoryId, setCategoryId] = useState(expenseCategories[0]?.id ?? '');
  const [limit, setLimit] = useState('');

  const monthBudgets = useMemo(() => {
    return state.budgets
      .filter((b) => b.month === selectedMonth)
      .map((budget) => {
        const category = state.categories.find((c) => c.id === budget.categoryId);
        const spent = state.transactions
          .filter(
            (tx) =>
              tx.type === 'expense' &&
              tx.categoryId === budget.categoryId &&
              tx.date.startsWith(selectedMonth)
          )
          .reduce((sum, tx) => sum + tx.amount, 0);
        const percent = budget.limit > 0 ? (spent / budget.limit) * 100 : 0;
        const status: 'ok' | 'warn' | 'over' =
          percent >= 100 ? 'over' : percent >= 80 ? 'warn' : 'ok';

        return {
          ...budget,
          categoryName: category?.name ?? 'Categoria',
          spent,
          percent,
          status,
        };
      });
  }, [state.budgets, state.categories, state.transactions, selectedMonth]);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const numLimit = Number(limit);
    if (!categoryId || Number.isNaN(numLimit) || numLimit <= 0) return;
    upsertBudget(categoryId, selectedMonth, numLimit);
    setLimit('');
  };

  return (
    <div>
      {monthBudgets.length === 0 ? (
        <Card style={{ marginBottom: 20 }}>
          <EmptyState>
            Nenhum orçamento definido para este mês. Crie limites por categoria abaixo para controlar seus gastos.
          </EmptyState>
        </Card>
      ) : (
        <BudgetList>
          {monthBudgets.map((item) => (
            <BudgetRow key={item.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong>{item.categoryName}</strong>
                  {item.status === 'over' && (
                    <Badge $tone="expense">
                      <AlertTriangle size={12} /> Limite excedido ({Math.round(item.percent)}%)
                    </Badge>
                  )}
                  {item.status === 'warn' && (
                    <Badge $tone="warning">Atenção ({Math.round(item.percent)}%)</Badge>
                  )}
                  {item.status === 'ok' && (
                    <Badge $tone="income">Dentro da meta ({Math.round(item.percent)}%)</Badge>
                  )}
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 13 }}>
                    <strong>{formatCurrency(item.spent)}</strong> de {formatCurrency(item.limit)}
                  </span>
                  <Button
                    $variant="danger"
                    $size="sm"
                    aria-label={`Remover orçamento de ${item.categoryName}`}
                    onClick={() => deleteBudget(item.id)}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
              </div>

              <Track>
                <Fill $percent={item.percent} $status={item.status} />
              </Track>
            </BudgetRow>
          ))}
        </BudgetList>
      )}

      <Card>
        <SectionHeader>
          <SectionTitle>Definir / Atualizar Orçamento Mensal</SectionTitle>
        </SectionHeader>

        <form onSubmit={handleSubmit}>
          <FormGrid>
            <FormField>
              <Label htmlFor="budget-category">Categoria</Label>
              <Select
                id="budget-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                {expenseCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField>
              <Label htmlFor="budget-limit">Limite Mensal (R$)</Label>
              <Input
                id="budget-limit"
                type="number"
                step="0.01"
                min="1"
                placeholder="Ex.: 1200"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                required
              />
            </FormField>
          </FormGrid>

          <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit">
              <Plus size={16} /> Salvar Meta
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
