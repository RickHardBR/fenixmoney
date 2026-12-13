import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import { AlertTriangle, ArrowDownCircle, ArrowUpCircle, CheckCircle2 } from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate, getDaysDifference } from '../utils/format';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  SectionHeader,
  SectionTitle,
} from './ui/Primitives';

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 18px;

  @media (max-width: 720px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
`;

const SummaryCard = styled(Card)<{ $fullMobile?: boolean }>`
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  @media (max-width: 720px) {
    padding: 14px;
    ${({ $fullMobile }) => ($fullMobile ? 'grid-column: 1 / -1;' : '')}
  }
`;

const FilterPills = styled.div`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  margin-bottom: 16px;

  @media (max-width: 600px) {
    flex-wrap: nowrap;
    overflow-x: auto;
    padding-bottom: 6px;
    -webkit-overflow-scrolling: touch;
  }
`;

const Pill = styled.button<{ $active: boolean }>`
  padding: 7px 14px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
  white-space: nowrap;
  border: 1px solid
    ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.border};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.primarySoft : theme.colors.bg};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textSecondary};
`;

const BillList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const BillRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.borderSubtle};
  flex-wrap: wrap;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    padding: 12px;
  }
`;

const BillActions = styled.div`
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

type BillFilter = 'pending_all' | 'payable' | 'receivable' | 'overdue' | 'next7' | 'settled';

export const BillsView: React.FC = () => {
  const { state, toggleTransactionStatus } = useFinance();
  const [filter, setFilter] = useState<BillFilter>('pending_all');

  const stats = useMemo(() => {
    const pending = state.transactions.filter(
      (tx) => tx.status === 'pending' && tx.type !== 'transfer'
    );
    const toPay = pending
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const toReceive = pending
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const overdueCount = pending.filter((tx) => getDaysDifference(tx.date) < 0).length;

    return { toPay, toReceive, overdueCount };
  }, [state.transactions]);

  const bills = useMemo(() => {
    return state.transactions
      .filter((tx) => tx.type !== 'transfer')
      .filter((tx) => {
        const diff = getDaysDifference(tx.date);
        switch (filter) {
          case 'payable':
            return tx.status === 'pending' && tx.type === 'expense';
          case 'receivable':
            return tx.status === 'pending' && tx.type === 'income';
          case 'overdue':
            return tx.status === 'pending' && diff < 0;
          case 'next7':
            return tx.status === 'pending' && diff >= 0 && diff <= 7;
          case 'settled':
            return tx.status === 'paid';
          case 'pending_all':
          default:
            return tx.status === 'pending';
        }
      })
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [state.transactions, filter]);

  return (
    <div>
      <SummaryGrid>
        <SummaryCard>
          <span style={{ fontSize: 12, color: '#9aa5b8', display: 'flex', gap: 6, alignItems: 'center' }}>
            <ArrowDownCircle size={15} color="#ef4444" /> Total a Pagar
          </span>
          <strong style={{ fontSize: 22, color: '#ef4444' }}>
            {formatCurrency(stats.toPay)}
          </strong>
        </SummaryCard>

        <SummaryCard>
          <span style={{ fontSize: 12, color: '#9aa5b8', display: 'flex', gap: 6, alignItems: 'center' }}>
            <ArrowUpCircle size={15} color="#10b981" /> Total a Receber
          </span>
          <strong style={{ fontSize: 22, color: '#10b981' }}>
            {formatCurrency(stats.toReceive)}
          </strong>
        </SummaryCard>

        <SummaryCard $fullMobile>
          <span style={{ fontSize: 12, color: '#9aa5b8', display: 'flex', gap: 6, alignItems: 'center' }}>
            <AlertTriangle size={15} color="#f59e0b" /> Contas Vencidas
          </span>
          <strong style={{ fontSize: 22, color: stats.overdueCount > 0 ? '#f59e0b' : '#f3f5f9' }}>
            {stats.overdueCount}
          </strong>
        </SummaryCard>
      </SummaryGrid>

      <Card>
        <SectionHeader>
          <SectionTitle>Agenda de Contas a Pagar e a Receber</SectionTitle>
        </SectionHeader>

        <FilterPills>
          <Pill $active={filter === 'pending_all'} onClick={() => setFilter('pending_all')}>
            Todas Pendentes
          </Pill>
          <Pill $active={filter === 'payable'} onClick={() => setFilter('payable')}>
            A Pagar
          </Pill>
          <Pill $active={filter === 'receivable'} onClick={() => setFilter('receivable')}>
            A Receber
          </Pill>
          <Pill $active={filter === 'overdue'} onClick={() => setFilter('overdue')}>
            Vencidas
          </Pill>
          <Pill $active={filter === 'next7'} onClick={() => setFilter('next7')}>
            Próximos 7 dias
          </Pill>
          <Pill $active={filter === 'settled'} onClick={() => setFilter('settled')}>
            Pagas / Recebidas
          </Pill>
        </FilterPills>

        {bills.length === 0 ? (
          <EmptyState>Nenhuma conta encontrada neste filtro.</EmptyState>
        ) : (
          <BillList>
            {bills.map((tx) => {
              const diff = getDaysDifference(tx.date);
              const isOverdue = tx.status === 'pending' && diff < 0;
              const isToday = tx.status === 'pending' && diff === 0;

              return (
                <BillRow key={tx.id}>
                  <div>
                    <div style={{ fontWeight: 600, marginBottom: 4 }}>{tx.description}</div>
                    <div style={{ fontSize: 12, color: '#9aa5b8', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                      <span>Vencimento: {formatDate(tx.date)}</span>
                      {tx.person && <span>• Contato: {tx.person}</span>}
                      <Badge $tone={tx.type === 'income' ? 'income' : 'expense'}>
                        {tx.type === 'income' ? 'A Receber' : 'A Pagar'}
                      </Badge>
                      {isOverdue && <Badge $tone="expense">Vencida há {Math.abs(diff)} dia(s)</Badge>}
                      {isToday && <Badge $tone="warning">Vence hoje</Badge>}
                    </div>
                  </div>

                  <BillActions>
                    <strong style={{ color: tx.type === 'income' ? '#10b981' : '#ef4444', fontSize: 15 }}>
                      {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                    </strong>
                    <Button
                      $variant={tx.status === 'paid' ? 'secondary' : 'success'}
                      $size="sm"
                      onClick={() => toggleTransactionStatus(tx.id)}
                    >
                      <CheckCircle2 size={14} />
                      {tx.status === 'paid'
                        ? 'Reabrir'
                        : tx.type === 'income'
                          ? 'Receber'
                          : 'Pagar'}
                    </Button>
                  </BillActions>
                </BillRow>
              );
            })}
          </BillList>
        )}
      </Card>
    </div>
  );
};
