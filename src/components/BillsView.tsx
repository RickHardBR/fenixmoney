import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard as CardIcon,
  Pencil,
  PlusCircle,
} from 'lucide-react';
import { Transaction } from '../types/finance';
import { useFinance } from '../context/FinanceContext';
import {
  formatCurrency,
  formatDate,
  formatMonthLabel,
  getDaysDifference,
} from '../utils/format';
import { buildConsolidatedInvoices, ConsolidatedInvoice } from '../utils/invoice';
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
  flex-direction: column;
  gap: 10px;
  padding: 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.borderSubtle};

  @media (max-width: 600px) {
    padding: 12px;
  }
`;

const BillMainLine = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;

  @media (max-width: 600px) {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
  }
`;

const BillActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;

  @media (max-width: 600px) {
    width: 100%;
    justify-content: space-between;
    padding-top: 8px;
    border-top: 1px solid ${({ theme }) => theme.colors.borderSubtle};
  }
`;

const SubItemsBox = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-top: 10px;
  border-top: 1px dashed ${({ theme }) => theme.colors.border};
`;

const SubItemRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textSecondary};
  padding: 6px 8px;
  border-radius: 8px;
  background: ${({ theme }) => theme.colors.surface};
`;

type BillFilter = 'pending_all' | 'payable' | 'receivable' | 'overdue' | 'next7' | 'settled';

type AgendaEntry =
  | { kind: 'single'; dueDate: string; tx: Transaction }
  | { kind: 'invoice'; dueDate: string; invoice: ConsolidatedInvoice };

interface BillsViewProps {
  onEditTransaction?: (tx: Transaction) => void;
  onAddAmountTransaction?: (tx: Transaction) => void;
}

export const BillsView: React.FC<BillsViewProps> = ({
  onEditTransaction,
  onAddAmountTransaction,
}) => {
  const { state, toggleTransactionStatus, payCardInvoice } = useFinance();
  const [filter, setFilter] = useState<BillFilter>('pending_all');
  const [expandedInvoiceId, setExpandedInvoiceId] = useState<string | null>(null);

  const consolidatedInvoices = useMemo(
    () => buildConsolidatedInvoices(state.transactions, state.creditCards),
    [state.transactions, state.creditCards]
  );

  const stats = useMemo(() => {
    const pendingDirect = state.transactions.filter(
      (tx) => tx.status === 'pending' && tx.type !== 'transfer' && !tx.creditCardId
    );
    const pendingInvoices = consolidatedInvoices.filter((inv) => inv.status === 'pending');

    const toPay =
      pendingDirect
        .filter((tx) => tx.type === 'expense')
        .reduce((sum, tx) => sum + tx.amount, 0) +
      pendingInvoices.reduce((sum, inv) => sum + inv.pendingAmount, 0);

    const toReceive = pendingDirect
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);

    const overdueCount =
      pendingDirect.filter((tx) => getDaysDifference(tx.date) < 0).length +
      pendingInvoices.filter((inv) => getDaysDifference(inv.dueDate) < 0).length;

    return { toPay, toReceive, overdueCount };
  }, [state.transactions, consolidatedInvoices]);

  const entries = useMemo(() => {
    const matchesFilter = (
      status: 'paid' | 'pending',
      type: 'income' | 'expense',
      dueDate: string
    ) => {
      const diff = getDaysDifference(dueDate);
      switch (filter) {
        case 'payable':
          return status === 'pending' && type === 'expense';
        case 'receivable':
          return status === 'pending' && type === 'income';
        case 'overdue':
          return status === 'pending' && diff < 0;
        case 'next7':
          return status === 'pending' && diff >= 0 && diff <= 7;
        case 'settled':
          return status === 'paid';
        case 'pending_all':
        default:
          return status === 'pending';
      }
    };

    const list: AgendaEntry[] = [];

    // Contas normais (sem cartão de crédito)
    state.transactions
      .filter((tx) => tx.type !== 'transfer' && !tx.creditCardId)
      .forEach((tx) => {
        if (matchesFilter(tx.status, tx.type === 'income' ? 'income' : 'expense', tx.date)) {
          list.push({ kind: 'single', dueDate: tx.date, tx });
        }
      });

    // Faturas consolidadas de cartão de crédito
    consolidatedInvoices.forEach((invoice) => {
      if (matchesFilter(invoice.status, 'expense', invoice.dueDate)) {
        list.push({ kind: 'invoice', dueDate: invoice.dueDate, invoice });
      }
    });

    return list.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [state.transactions, consolidatedInvoices, filter]);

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

        {entries.length === 0 ? (
          <EmptyState>Nenhuma conta encontrada neste filtro.</EmptyState>
        ) : (
          <BillList>
            {entries.map((entry) => {
              if (entry.kind === 'invoice') {
                const { invoice } = entry;
                const diff = getDaysDifference(invoice.dueDate);
                const isOverdue = invoice.status === 'pending' && diff < 0;
                const isToday = invoice.status === 'pending' && diff === 0;
                const isExpanded = expandedInvoiceId === invoice.id;

                return (
                  <BillRow key={invoice.id}>
                    <BillMainLine>
                      <div>
                        <div style={{ fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                          <CardIcon size={15} color={invoice.card.color} />
                          Fatura {invoice.card.name} — {formatMonthLabel(invoice.invoiceMonth)}
                        </div>
                        <div style={{ fontSize: 12, color: '#9aa5b8', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                          <span>Vencimento: {formatDate(invoice.dueDate)}</span>
                          <span>• {invoice.transactions.length} {invoice.transactions.length === 1 ? 'compra' : 'compras'}</span>
                          <Badge $tone={invoice.status === 'paid' ? 'income' : 'transfer'}>
                            {invoice.status === 'paid' ? 'Fatura Paga' : 'Fatura Consolidada'}
                          </Badge>
                          {isOverdue && <Badge $tone="expense">Vencida há {Math.abs(diff)} dia(s)</Badge>}
                          {isToday && <Badge $tone="warning">Vence hoje</Badge>}
                        </div>
                      </div>

                      <BillActions>
                        <strong style={{ color: '#ef4444', fontSize: 15 }}>
                          - {formatCurrency(invoice.totalAmount)}
                        </strong>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          <Button
                            $variant="secondary"
                            $size="sm"
                            onClick={() => setExpandedInvoiceId(isExpanded ? null : invoice.id)}
                          >
                            {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                            Itens
                          </Button>
                          {invoice.status === 'pending' && (
                            <Button
                              $variant="success"
                              $size="sm"
                              onClick={() => payCardInvoice(invoice.card.id, invoice.invoiceMonth)}
                            >
                              <CheckCircle2 size={14} /> Pagar Fatura
                            </Button>
                          )}
                        </div>
                      </BillActions>
                    </BillMainLine>

                    {isExpanded && (
                      <SubItemsBox>
                        {invoice.transactions.map((tx) => (
                          <SubItemRow key={tx.id}>
                            <span>
                              {formatDate(tx.date)} • <strong style={{ color: '#f3f5f9' }}>{tx.description}</strong>
                            </span>
                            <strong style={{ color: '#ef4444' }}>{formatCurrency(tx.amount)}</strong>
                          </SubItemRow>
                        ))}
                      </SubItemsBox>
                    )}
                  </BillRow>
                );
              }

              const { tx } = entry;
              const diff = getDaysDifference(tx.date);
              const isOverdue = tx.status === 'pending' && diff < 0;
              const isToday = tx.status === 'pending' && diff === 0;

              return (
                <BillRow key={tx.id}>
                  <BillMainLine>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>{tx.description}</div>
                      <div style={{ fontSize: 12, color: '#9aa5b8', display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span>Vencimento: {formatDate(tx.date)}</span>
                        {tx.person && <span>• Contato: {tx.person}</span>}
                        <Badge
                          $tone={
                            tx.status === 'paid'
                              ? 'income'
                              : tx.type === 'income'
                                ? 'income'
                                : 'expense'
                          }
                        >
                          {tx.status === 'paid'
                            ? tx.type === 'income'
                              ? 'Recebido'
                              : 'Pago'
                            : tx.type === 'income'
                              ? 'A Receber'
                              : 'A Pagar'}
                        </Badge>
                        {isOverdue && <Badge $tone="expense">Vencida há {Math.abs(diff)} dia(s)</Badge>}
                        {isToday && <Badge $tone="warning">Vence hoje</Badge>}
                      </div>
                    </div>

                    <BillActions>
                      <strong style={{ color: tx.type === 'income' ? '#10b981' : '#ef4444', fontSize: 15 }}>
                        {tx.type === 'income' ? '+' : '-'} {formatCurrency(tx.amount)}
                      </strong>
                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {onAddAmountTransaction && (
                          <Button
                            $variant="ghost"
                            $size="sm"
                            aria-label={`Acrescentar valor em ${tx.description}`}
                            onClick={() => onAddAmountTransaction(tx)}
                          >
                            <PlusCircle size={14} />
                          </Button>
                        )}
                        {onEditTransaction && (
                          <Button
                            $variant="ghost"
                            $size="sm"
                            aria-label={`Editar ${tx.description}`}
                            onClick={() => onEditTransaction(tx)}
                          >
                            <Pencil size={14} />
                          </Button>
                        )}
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
                      </div>
                    </BillActions>
                  </BillMainLine>
                </BillRow>
              );
            })}
          </BillList>
        )}
      </Card>
    </div>
  );
};
