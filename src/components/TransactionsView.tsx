import React, { useMemo, useState } from 'react';
import styled from 'styled-components';
import {
  CheckCircle2,
  Clock,
  Search,
  Trash2,
} from 'lucide-react';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate } from '../utils/format';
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
  margin-bottom: 18px;

  @media (max-width: 820px) {
    grid-template-columns: 1fr 1fr;
  }

  @media (max-width: 500px) {
    grid-template-columns: 1fr;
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

const Right = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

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

export const TransactionsView: React.FC = () => {
  const { state, selectedMonth, toggleTransactionStatus, deleteTransaction } = useFinance();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'paid' | 'pending'>('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const filtered = useMemo(() => {
    return state.transactions
      .filter((tx) => tx.date.startsWith(selectedMonth))
      .filter((tx) => (typeFilter === 'all' ? true : tx.type === typeFilter))
      .filter((tx) => (statusFilter === 'all' ? true : tx.status === statusFilter))
      .filter((tx) => (categoryFilter === 'all' ? true : tx.categoryId === categoryFilter))
      .filter((tx) => {
        if (!search.trim()) return true;
        const term = search.toLowerCase();
        return (
          tx.description.toLowerCase().includes(term) ||
          (tx.person?.toLowerCase().includes(term) ?? false)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.transactions, selectedMonth, typeFilter, statusFilter, categoryFilter, search]);

  return (
    <Card>
      <SectionHeader>
        <SectionTitle>Lançamentos do Mês ({filtered.length})</SectionTitle>
      </SectionHeader>

      <FiltersBar>
        <SearchBox>
          <Search size={15} />
          <Input
            placeholder="Buscar descrição ou pessoa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </SearchBox>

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
      </FiltersBar>

      {filtered.length === 0 ? (
        <EmptyState>Nenhum lançamento encontrado para os filtros selecionados.</EmptyState>
      ) : (
        <TableList>
          {filtered.map((tx) => {
            const category = state.categories.find((c) => c.id === tx.categoryId);
            const wallet = state.wallets.find((w) => w.id === tx.walletId);
            const card = state.creditCards.find((c) => c.id === tx.creditCardId);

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
                    {tx.isRecurring && <Badge $tone="neutral">Recorrente</Badge>}
                  </TitleLine>

                  <MetaLine>
                    <span>{formatDate(tx.date)}</span>
                    {category && <span>• {category.name}</span>}
                    {wallet && <span>• {wallet.name}</span>}
                    {card && <span>• Cartão: {card.name}</span>}
                    {tx.person && <span>• Pessoa: {tx.person}</span>}
                  </MetaLine>
                </Left>

                <Right>
                  <Amount $type={tx.type}>
                    {tx.type === 'income' ? '+' : tx.type === 'expense' ? '-' : ''}{' '}
                    {formatCurrency(tx.amount)}
                  </Amount>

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
                </Right>
              </TxRow>
            );
          })}
        </TableList>
      )}
    </Card>
  );
};
