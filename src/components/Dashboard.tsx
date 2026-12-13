import React, { useMemo } from 'react';
import styled from 'styled-components';
import {
  AlertCircle,
  ArrowDownCircle,
  ArrowUpCircle,
  CalendarClock,
  CheckCircle2,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart as RechartsPieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFinance } from '../context/FinanceContext';
import {
  formatCurrency,
  formatDate,
  getDaysDifference,
  shiftMonthKey,
} from '../utils/format';
import { Badge, Button, Card, EmptyState, SectionHeader, SectionTitle } from './ui/Primitives';

const KpiGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;

  @media (max-width: 1200px) {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  @media (max-width: 720px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
`;

const KpiCard = styled(Card)<{ $highlight?: boolean; $fullMobile?: boolean }>`
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-color: ${({ $highlight, theme }) =>
    $highlight ? 'rgba(249, 115, 22, 0.5)' : theme.colors.border};
  background: ${({ $highlight, theme }) =>
    $highlight
      ? 'linear-gradient(145deg, rgba(249, 115, 22, 0.14), rgba(20, 25, 35, 1))'
      : theme.colors.surface};

  @media (max-width: 720px) {
    padding: 14px;
    ${({ $fullMobile }) => ($fullMobile ? 'grid-column: 1 / -1;' : '')}
  }
`;

const KpiHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: 12px;
  font-weight: 600;
`;

const KpiValue = styled.div<{ $color?: string }>`
  font-size: 21px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: ${({ $color, theme }) => $color ?? theme.colors.text};

  @media (max-width: 600px) {
    font-size: 18px;
  }
`;

const KpiMeta = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const ChartsGrid = styled.div`
  display: grid;
  grid-template-columns: 1.35fr 1fr;
  gap: 16px;
  margin-bottom: 20px;

  @media (max-width: 960px) {
    grid-template-columns: 1fr;
  }
`;

const ChartWrapper = styled.div`
  width: 100%;
  height: 260px;
`;

const LegendList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 12px;
`;

const LegendItem = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
`;

const LegendLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const Dot = styled.span<{ $color: string }>`
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: ${({ $color }) => $color};
`;

const UpcomingList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const UpcomingRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.borderSubtle};
  flex-wrap: wrap;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
`;

const RowInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
`;

const RowTitle = styled.div`
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
`;

const RowSub = styled.div`
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
`;

const RowRight = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;

  @media (max-width: 600px) {
    width: 100%;
    justify-content: space-between;
    padding-top: 8px;
    border-top: 1px solid ${({ theme }) => theme.colors.borderSubtle};
  }
`;

interface DashboardProps {
  onNavigateBills: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ onNavigateBills }) => {
  const { state, selectedMonth, getWalletBalance, toggleTransactionStatus } = useFinance();

  const summary = useMemo(() => {
    const currentBalance = state.wallets.reduce(
      (sum, w) => sum + getWalletBalance(w.id),
      0
    );

    const monthTxs = state.transactions.filter((tx) => tx.date.startsWith(selectedMonth));

    const incomeTotal = monthTxs
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const incomePending = monthTxs
      .filter((tx) => tx.type === 'income' && tx.status === 'pending')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const expenseTotal = monthTxs
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const expensePending = monthTxs
      .filter((tx) => tx.type === 'expense' && tx.status === 'pending')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const projectedBalance = currentBalance + incomePending - expensePending;
    const safeToSpend = Math.max(0, currentBalance - expensePending);

    return {
      currentBalance,
      incomeTotal,
      incomePending,
      expenseTotal,
      expensePending,
      projectedBalance,
      safeToSpend,
    };
  }, [state.wallets, state.transactions, selectedMonth, getWalletBalance]);

  const categoryChartData = useMemo(() => {
    const monthExpenses = state.transactions.filter(
      (tx) => tx.type === 'expense' && tx.date.startsWith(selectedMonth)
    );
    const grouped = new Map<string, number>();

    monthExpenses.forEach((tx) => {
      grouped.set(tx.categoryId, (grouped.get(tx.categoryId) ?? 0) + tx.amount);
    });

    return Array.from(grouped.entries())
      .map(([categoryId, value]) => {
        const category = state.categories.find((c) => c.id === categoryId);
        return {
          name: category?.name ?? 'Outros',
          value: Number(value.toFixed(2)),
          color: category?.color ?? '#64748b',
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [state.transactions, state.categories, selectedMonth]);

  const monthlyComparisonData = useMemo(() => {
    const months = [-2, -1, 0, 1].map((delta) => shiftMonthKey(selectedMonth, delta));
    return months.map((monthKey) => {
      const txs = state.transactions.filter((tx) => tx.date.startsWith(monthKey));
      const receitas = txs
        .filter((tx) => tx.type === 'income')
        .reduce((sum, tx) => sum + tx.amount, 0);
      const despesas = txs
        .filter((tx) => tx.type === 'expense')
        .reduce((sum, tx) => sum + tx.amount, 0);
      const [year, month] = monthKey.split('-');
      return {
        month: `${month}/${year.slice(2)}`,
        Receitas: Number(receitas.toFixed(2)),
        Despesas: Number(despesas.toFixed(2)),
      };
    });
  }, [state.transactions, selectedMonth]);

  const upcomingBills = useMemo(() => {
    return state.transactions
      .filter((tx) => tx.status === 'pending' && tx.type !== 'transfer')
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(0, 6);
  }, [state.transactions]);

  return (
    <div>
      <KpiGrid>
        <KpiCard $fullMobile>
          <KpiHeader>
            <span>Saldo Atual</span>
            <Wallet size={16} color="#f97316" />
          </KpiHeader>
          <KpiValue>{formatCurrency(summary.currentBalance)}</KpiValue>
          <KpiMeta>{state.wallets.length} carteiras ativas</KpiMeta>
        </KpiCard>

        <KpiCard>
          <KpiHeader>
            <span>Receitas do Mês</span>
            <ArrowUpCircle size={16} color="#10b981" />
          </KpiHeader>
          <KpiValue $color="#10b981">{formatCurrency(summary.incomeTotal)}</KpiValue>
          <KpiMeta>A receber: {formatCurrency(summary.incomePending)}</KpiMeta>
        </KpiCard>

        <KpiCard>
          <KpiHeader>
            <span>Despesas do Mês</span>
            <ArrowDownCircle size={16} color="#ef4444" />
          </KpiHeader>
          <KpiValue $color="#ef4444">{formatCurrency(summary.expenseTotal)}</KpiValue>
          <KpiMeta>A pagar: {formatCurrency(summary.expensePending)}</KpiMeta>
        </KpiCard>

        <KpiCard>
          <KpiHeader>
            <span>Saldo Previsto</span>
            <TrendingUp size={16} color="#3b82f6" />
          </KpiHeader>
          <KpiValue $color={summary.projectedBalance >= 0 ? '#f3f5f9' : '#ef4444'}>
            {formatCurrency(summary.projectedBalance)}
          </KpiValue>
          <KpiMeta>Considerando contas pendentes</KpiMeta>
        </KpiCard>

        <KpiCard $highlight $fullMobile>
          <KpiHeader>
            <span>Livre para Gastar</span>
            <ShieldCheck size={16} color="#fbbf24" />
          </KpiHeader>
          <KpiValue $color="#fbbf24">{formatCurrency(summary.safeToSpend)}</KpiValue>
          <KpiMeta>Saldo atual menos contas a pagar</KpiMeta>
        </KpiCard>
      </KpiGrid>

      <ChartsGrid>
        <Card>
          <SectionHeader>
            <SectionTitle>Receitas × Despesas (Fluxo Mensal)</SectionTitle>
          </SectionHeader>
          <ChartWrapper>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#262f42" />
                <XAxis dataKey="month" stroke="#9aa5b8" fontSize={12} />
                <YAxis stroke="#9aa5b8" fontSize={12} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    backgroundColor: '#141923',
                    borderColor: '#262f42',
                    borderRadius: '10px',
                    color: '#f3f5f9',
                  }}
                />
                <Bar dataKey="Receitas" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Despesas" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartWrapper>
        </Card>

        <Card>
          <SectionHeader>
            <SectionTitle>Gastos por Categoria</SectionTitle>
          </SectionHeader>
          {categoryChartData.length === 0 ? (
            <EmptyState>Nenhuma despesa registrada neste mês.</EmptyState>
          ) : (
            <>
              <ChartWrapper style={{ height: 185 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <RechartsPieChart>
                    <Pie
                      data={categoryChartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={3}
                    >
                      {categoryChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value: number) => formatCurrency(value)}
                      contentStyle={{
                        backgroundColor: '#141923',
                        borderColor: '#262f42',
                        borderRadius: '10px',
                      }}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
              </ChartWrapper>
              <LegendList>
                {categoryChartData.slice(0, 5).map((item) => (
                  <LegendItem key={item.name}>
                    <LegendLeft>
                      <Dot $color={item.color} />
                      <span>{item.name}</span>
                    </LegendLeft>
                    <strong>{formatCurrency(item.value)}</strong>
                  </LegendItem>
                ))}
              </LegendList>
            </>
          )}
        </Card>
      </ChartsGrid>

      <Card>
        <SectionHeader>
          <SectionTitle>
            <CalendarClock size={18} color="#f97316" />
            Próximas Contas a Pagar e a Receber
          </SectionTitle>
          <Button $variant="secondary" $size="sm" onClick={onNavigateBills}>
            Ver todas
          </Button>
        </SectionHeader>

        {upcomingBills.length === 0 ? (
          <EmptyState>Tudo em dia! Nenhuma conta pendente.</EmptyState>
        ) : (
          <UpcomingList>
            {upcomingBills.map((tx) => {
              const daysDiff = getDaysDifference(tx.date);
              const isOverdue = daysDiff < 0;
              const isToday = daysDiff === 0;
              return (
                <UpcomingRow key={tx.id}>
                  <RowInfo>
                    <RowTitle>{tx.description}</RowTitle>
                    <RowSub>
                      <span>Vencimento: {formatDate(tx.date)}</span>
                      {tx.person && <span>• {tx.person}</span>}
                      {isOverdue && (
                        <Badge $tone="expense">
                          <AlertCircle size={12} /> Vencida
                        </Badge>
                      )}
                      {isToday && <Badge $tone="warning">Vence hoje</Badge>}
                      <Badge $tone={tx.type === 'income' ? 'income' : 'expense'}>
                        {tx.type === 'income' ? 'A Receber' : 'A Pagar'}
                      </Badge>
                    </RowSub>
                  </RowInfo>

                  <RowRight>
                    <strong
                      style={{
                        color: tx.type === 'income' ? '#10b981' : '#ef4444',
                        fontSize: 15,
                      }}
                    >
                      {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </strong>
                    <Button
                      $variant="success"
                      $size="sm"
                      onClick={() => toggleTransactionStatus(tx.id)}
                    >
                      <CheckCircle2 size={14} />
                      {tx.type === 'income' ? 'Receber' : 'Pagar'}
                    </Button>
                  </RowRight>
                </UpcomingRow>
              );
            })}
          </UpcomingList>
        )}
      </Card>
    </div>
  );
};
