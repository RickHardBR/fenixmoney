import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import {
  CheckCircle2,
  Clock,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { Transaction } from '../types/finance';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate } from '../utils/format';
import { getInvoiceMonthForTransaction } from '../utils/invoice';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  SectionHeader,
  SectionTitle,
  Select,
} from './ui/Primitives';

const FiltersBar = styled.div`
  display: grid;
  grid-template-columns: 1.6fr 1fr 1fr 1fr;
  gap: 10px;
  margin-bottom: 10px;

  @media (max-width: 900px) {
    grid-template-columns: 1fr 1fr;
  }

  @media (max-width: 500px) {
    grid-template-columns: 1fr;
  }
`;

const SecondaryFiltersBar = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 10px;
  margin-bottom: 14px;

  @media (max-width: 720px) {
    grid-template-columns: 1fr;
  }
`;

const SummaryStrip = styled.div`
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  padding: 12px 14px;
  margin-bottom: 16px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.border};

  @media (max-width: 720px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
`;

const StripItem = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;

  span {
    font-size: 11px;
    color: ${({ theme }) => theme.colors.textMuted};
  }

  strong {
    font-size: 14px;
  }
`;

const SearchBox = styled.div`
  position: relative;
  display: flex;
  align-items: center;

  svg {
    position: absolute;
    left: 12px;
    color: ${({ theme }) => theme.colors.textMuted};
    pointer-events: none;
  }

  input {
    padding-left: 36px;
  }
`;

const TableList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const TxRow = styled.div`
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

const Left = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
  min-width: 200px;
`;

const TitleLine = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.text};
  flex-wrap: wrap;
`;

const MetaLine = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: ${({ theme }) => theme.colors.textMuted};
  flex-wrap: wrap;
`;

const NotesText = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textSecondary};
  white-space: pre-line;
  margin-top: 2px;
  padding-left: 8px;
  border-left: 2px solid ${({ theme }) => theme.colors.border};
`;

const Right = styled.div`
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

const Amount = styled.span<{ $type: 'income' | 'expense' | 'transfer' }>`
  font-size: 15px;
  font-weight: 700;
  color: ${({ $type, theme }) =>
    $type === 'income'
      ? theme.colors.income
      : $type === 'expense'
        ? theme.colors.expense
        : theme.colors.transfer};
`;

interface TransactionsViewProps {
  onEditTransaction?: (tx: Transaction) => void;
  onAddAmountTransaction?: (tx: Transaction) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  onEditTransaction,
  onAddAmountTransaction,
}) => {
  const { state, selectedMonth, toggleTransactionStatus, deleteTransaction } = useFinance();
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState<'month_purchase' | 'month_invoice' | 'all_time'>('month_purchase');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all'); // wallet:<id> ou card:<id>

  const filtered = useMemo(() => {
    return state.transactions
      .filter((tx) => {
        if (scope === 'all_time') return true;
        if (scope === 'month_invoice' && tx.creditCardId) {
          const card = state.creditCards.find((c) => c.id === tx.creditCardId);
          if (card) {
            return getInvoiceMonthForTransaction(tx.date, card) === selectedMonth;
          }
        }
        return tx.date.startsWith(selectedMonth);
      })
      .filter((tx) => (typeFilter === 'all' ? true : tx.type === typeFilter))
      .filter((tx) => (statusFilter === 'all' ? true : tx.status === statusFilter))
      .filter((tx) => (categoryFilter === 'all' ? true : tx.categoryId === categoryFilter))
      .filter((tx) => {
        if (sourceFilter === 'all') return true;
        if (sourceFilter.startsWith('card:')) {
          return tx.creditCardId === sourceFilter.slice(5);
        }
        if (sourceFilter.startsWith('wallet:')) {
          const targetWallet = sourceFilter.slice(7);
          return tx.walletId === targetWallet || tx.destinationWalletId === targetWallet;
        }
        return true;
      })
      .filter((tx) => {
        if (!search.trim()) return true;
        const term = search.toLowerCase();
        const cardName = state.creditCards.find((c) => c.id === tx.creditCardId)?.name ?? '';
        const catName = state.categories.find((c) => c.id === tx.categoryId)?.name ?? '';
        return (
          tx.description.toLowerCase().includes(term) ||
          (tx.person?.toLowerCase().includes(term) ?? false) ||
          (tx.notes?.toLowerCase().includes(term) ?? false) ||
          cardName.toLowerCase().includes(term) ||
          catName.toLowerCase().includes(term)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [
    state.transactions,
    state.creditCards,
    state.categories,
    selectedMonth,
    scope,
    typeFilter,
    statusFilter,
    categoryFilter,
    sourceFilter,
    search,
  ]);

  const totals = useMemo(() => {
    const income = filtered
      .filter((tx) => tx.type === 'income')
      .reduce((sum, tx) => sum + tx.amount, 0);
    const expense = filtered
      .filter((tx) => tx.type === 'expense')
      .reduce((sum, tx) => sum + tx.amount, 0);
    return {
      count: filtered.length,
      income,
      expense,
      net: income - expense,
    };
  }, [filtered]);

  return (
    <Card>
      <SectionHeader>
        <SectionTitle>Lançamentos ({filtered.length})</SectionTitle>
      </SectionHeader>

      <FiltersBar>
        <SearchBox>
          <Search size={15} />
          <Input
            placeholder="Buscar descrição, cartão, pessoa ou nota..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </SearchBox>

        <Select
          aria-label="Período da busca"
          value={scope}
          onChange={(e) =>
            setScope(e.target.value as 'month_purchase' | 'month_invoice' | 'all_time')
          }
        >
          <option value="month_purchase">Mês (Data da Compra)</option>
          <option value="month_invoice">Mês (Fatura / Pagamento)</option>
          <option value="all_time">Todos os Meses</option>
        </Select>

        <Select
          aria-label="Filtrar por cartão ou carteira"
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
        >
          <option value="all">Todas contas e cartões</option>
          {state.creditCards.map((card) => (
            <option key={card.id} value={`card:${card.id}`}>
              Cartão: {card.name}
            </option>
          ))}
          {state.wallets.map((wallet) => (
            <option key={wallet.id} value={`wallet:${wallet.id}`}>
              Carteira: {wallet.name}
            </option>
          ))}
        </Select>

        <Select
          aria-label="Filtrar por tipo"
          value={typeFilter}
          onChange={(e) =>
            setTypeFilter(e.target.value as 'all' | 'income' | 'expense' | 'transfer')
          }
        >
          <option value="all">Todos os tipos</option>
          <option value="expense">Despesas</option>
          <option value="income">Receitas</option>
          <option value="transfer">Transferências</option>
        </Select>
      </FiltersBar>

      <SecondaryFiltersBar>
        <Select
          aria-label="Filtrar por status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'paid' | 'pending')}
        >
          <option value="all">Todos os status</option>
          <option value="paid">Liquidados</option>
          <option value="pending">Pendentes</option>
        </Select>

        <Select
          aria-label="Filtrar por categoria"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="all">Todas categorias</option>
          {state.categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </Select>

        <Button
          $variant="secondary"
          $size="sm"
          onClick={() => {
            setSearch('');
            setScope('month_purchase');
            setTypeFilter('all');
            setStatusFilter('all');
            setCategoryFilter('all');
            setSourceFilter('all');
          }}
        >
          Limpar Filtros
        </Button>
      </SecondaryFiltersBar>

      <SummaryStrip aria-label="Resumo dos lançamentos filtrados">
        <StripItem>
          <span>Encontrados</span>
          <strong>{totals.count} {totals.count === 1 ? 'item' : 'itens'}</strong>
        </StripItem>
        <StripItem>
          <span>Receitas no Filtro</span>
          <strong style={{ color: '#10b981' }}>{formatCurrency(totals.income)}</strong>
        </StripItem>
        <StripItem>
          <span>Despesas no Filtro</span>
          <strong style={{ color: '#ef4444' }}>{formatCurrency(totals.expense)}</strong>
        </StripItem>
        <StripItem>
          <span>Saldo do Filtro</span>
          <strong style={{ color: totals.net >= 0 ? '#f3f5f9' : '#ef4444' }}>
            {formatCurrency(totals.net)}
          </strong>
        </StripItem>
      </SummaryStrip>

      {filtered.length === 0 ? (
        <EmptyState>Nenhum lançamento encontrado para os filtros selecionados.</EmptyState>
      ) : (
        <TableList>
          {filtered.map((tx) => {
            const category = state.categories.find((c) => c.id === tx.categoryId);
            const wallet = state.wallets.find((w) => w.id === tx.walletId);
            const card = state.creditCards.find((c) => c.id === tx.creditCardId);
            const invoiceMonth = card ? getInvoiceMonthForTransaction(tx.date, card) : null;

            return (
              <TxRow key={tx.id}>
                <Left>
                  <TitleLine>
                    <span>{tx.description}</span>
                    <Badge $tone={tx.status === 'paid' ? 'income' : 'warning'}>
                      {tx.status === 'paid' ? (
                        <>
                          <CheckCircle2 size={11} />
                          {tx.type === 'income' ? 'Recebido' : 'Pago'}
                        </>
                      ) : (
                        <>
                          <Clock size={11} />
                          Pendente
                        </>
                      )}
                    </Badge>
                    {card && invoiceMonth && (
                      <Badge $tone="transfer">
                        Fatura {invoiceMonth.slice(5)}/{invoiceMonth.slice(0, 4)}
                      </Badge>
                    )}
                    {tx.isRecurring && <Badge $tone="neutral">Recorrente</Badge>}
                  </TitleLine>

                  <MetaLine>
                    <span>{formatDate(tx.date)}</span>
                    {category && <span>• {category.name}</span>}
                    {wallet && <span>• {wallet.name}</span>}
                    {card && <span>• Cartão: {card.name}</span>}
                    {tx.person && <span>• Pessoa: {tx.person}</span>}
                  </MetaLine>

                  {tx.notes && <NotesText>{tx.notes}</NotesText>}
                </Left>

                <Right>
                  <Amount $type={tx.type}>
                    {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}{' '}
                    {formatCurrency(tx.amount)}
                  </Amount>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    {onAddAmountTransaction && tx.type !== 'transfer' && (
                      <Button
                        $variant="ghost"
                        $size="sm"
                        aria-label={`Acrescentar valor em ${tx.description}`}
                        onClick={() => onAddAmountTransaction(tx)}
                      >
                        <PlusCircle size={14} /> Somar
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
                      {tx.status === 'paid' ? 'Reabrir' : 'Dar Baixa'}
                    </Button>

                    <Button
                      $variant="danger"
                      $size="sm"
                      aria-label={`Excluir ${tx.description}`}
                      onClick={() => deleteTransaction(tx.id)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </Right>
              </TxRow>
            );
          })}
        </TableList>
      )}
    </Card>
  );
};
