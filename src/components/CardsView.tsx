import React, { useState } from 'react';
import styled from 'styled-components';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CreditCard as CardIcon,
  Pencil,
  Plus,
  PlusCircle,
  Trash2,
} from 'lucide-react';
import { Transaction } from '../types/finance';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency, formatDate } from '../utils/format';
import { getCardInvoiceTransactions, getInvoiceDueDate } from '../utils/invoice';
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

const CardsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 20px;

  @media (max-width: 820px) {
    grid-template-columns: 1fr;
  }
`;

const CreditCardBox = styled(Card)<{ $accent: string }>`
  border-top: 3px solid ${({ $accent }) => $accent};
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const ProgressTrack = styled.div`
  width: 100%;
  height: 10px;
  border-radius: 999px;
  background: ${({ theme }) => theme.colors.bg};
  overflow: hidden;
`;

const ProgressFill = styled.div<{ $percent: number; $color: string }>`
  height: 100%;
  width: ${({ $percent }) => Math.min(100, $percent)}%;
  background: ${({ $color }) => $color};
  border-radius: 999px;
  transition: width 0.25s ease;
`;

const InvoiceItemsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px solid ${({ theme }) => theme.colors.borderSubtle};
`;

const InvoiceItemRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radii.sm};
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.borderSubtle};
  flex-wrap: wrap;
`;

interface CardsViewProps {
  onNewCardTransaction?: (cardId: string) => void;
  onEditTransaction?: (tx: Transaction) => void;
  onAddAmountTransaction?: (tx: Transaction) => void;
}

export const CardsView: React.FC<CardsViewProps> = ({
  onNewCardTransaction,
  onEditTransaction,
  onAddAmountTransaction,
}) => {
  const {
    state,
    selectedMonth,
    addCreditCard,
    deleteCreditCard,
    payCardInvoice,
    deleteTransaction,
  } = useFinance();

  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [limit, setLimit] = useState('3000');
  const [closingDay, setClosingDay] = useState('18');
  const [dueDay, setDueDay] = useState('25');
  const [walletId, setWalletId] = useState(state.wallets[0]?.id ?? '');
  const [color, setColor] = useState('#8b5cf6');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    addCreditCard({
      name: name.trim(),
      limit: Number(limit) || 0,
      closingDay: Math.min(31, Math.max(1, Number(closingDay) || 1)),
      dueDay: Math.min(31, Math.max(1, Number(dueDay) || 10)),
      walletId: walletId || state.wallets[0]?.id || '',
      color,
    });
    setName('');
  };

  return (
    <div>
      {state.creditCards.length === 0 ? (
        <Card style={{ marginBottom: 20 }}>
          <EmptyState>Nenhum cartão cadastrado ainda. Adicione o primeiro abaixo.</EmptyState>
        </Card>
      ) : (
        <CardsGrid>
          {state.creditCards.map((card) => {
            const invoiceTxs = getCardInvoiceTransactions(
              state.transactions,
              card,
              selectedMonth
            );
            const invoiceTotal = invoiceTxs.reduce((sum, tx) => sum + tx.amount, 0);
            const pendingInvoice = invoiceTxs
              .filter((tx) => tx.status === 'pending')
              .reduce((sum, tx) => sum + tx.amount, 0);
            const dueDate = getInvoiceDueDate(selectedMonth, card);
            const totalPendingLimitUsed = state.transactions
              .filter((tx) => tx.creditCardId === card.id && tx.status === 'pending')
              .reduce((sum, tx) => sum + tx.amount, 0);
            const available = Math.max(0, card.limit - totalPendingLimitUsed);
            const usagePercent = card.limit > 0 ? (totalPendingLimitUsed / card.limit) * 100 : 0;
            const isExpanded = expandedCardId === card.id;

            return (
              <CreditCardBox key={card.id} $accent={card.color}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <CardIcon size={18} color={card.color} />
                    <strong>{card.name}</strong>
                  </div>
                  <Badge $tone={pendingInvoice > 0 ? 'warning' : 'income'}>
                    {pendingInvoice > 0 ? 'Fatura em aberto' : 'Fatura paga'}
                  </Badge>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 12, color: '#9aa5b8' }}>
                      Fatura do Mês ({invoiceTxs.length} {invoiceTxs.length === 1 ? 'item' : 'itens'})
                    </div>
                    <strong style={{ fontSize: 22 }}>{formatCurrency(invoiceTotal)}</strong>
                    <div style={{ fontSize: 11, color: '#9aa5b8', marginTop: 2 }}>
                      Vencimento: {formatDate(dueDate)}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: '#9aa5b8' }}>Limite Disponível</div>
                    <strong style={{ fontSize: 18, color: '#10b981' }}>
                      {formatCurrency(available)}
                    </strong>
                  </div>
                </div>

                <div>
                  <ProgressTrack>
                    <ProgressFill
                      $percent={usagePercent}
                      $color={usagePercent >= 85 ? '#ef4444' : card.color}
                    />
                  </ProgressTrack>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 11,
                      color: '#6b768c',
                      marginTop: 6,
                      gap: 8,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span>
                      Fecha dia {card.closingDay} • Vence dia {card.dueDay}
                    </span>
                    <span>Limite total: {formatCurrency(card.limit)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {onNewCardTransaction && (
                      <Button
                        $variant="primary"
                        $size="sm"
                        onClick={() => onNewCardTransaction(card.id)}
                      >
                        <Plus size={14} /> Lançar na Fatura
                      </Button>
                    )}
                    <Button
                      $variant="secondary"
                      $size="sm"
                      onClick={() => setExpandedCardId(isExpanded ? null : card.id)}
                    >
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      Ver Itens ({invoiceTxs.length})
                    </Button>
                    <Button
                      $variant="success"
                      $size="sm"
                      disabled={pendingInvoice === 0}
                      onClick={() => payCardInvoice(card.id, selectedMonth)}
                    >
                      <CheckCircle2 size={14} /> Pagar Fatura
                    </Button>
                  </div>
                  <Button
                    $variant="danger"
                    $size="sm"
                    aria-label={`Excluir cartão ${card.name}`}
                    onClick={() => deleteCreditCard(card.id)}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>

                {isExpanded && (
                  <InvoiceItemsList>
                    {invoiceTxs.length === 0 ? (
                      <div style={{ fontSize: 12, color: '#9aa5b8', padding: '8px 0' }}>
                        Nenhuma compra lançada nesta fatura ainda. Compras feitas até o dia {card.closingDay} entram aqui automaticamente.
                      </div>
                    ) : (
                      invoiceTxs.map((tx) => (
                        <InvoiceItemRow key={tx.id}>
                          <div>
                            <div style={{ fontWeight: 600, fontSize: 13 }}>{tx.description}</div>
                            <div style={{ fontSize: 11, color: '#9aa5b8' }}>
                              Compra em {formatDate(tx.date)} • {tx.status === 'paid' ? 'Pago' : 'Em aberto'}
                            </div>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <strong style={{ color: '#ef4444', fontSize: 13 }}>
                              {formatCurrency(tx.amount)}
                            </strong>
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
                              $variant="danger"
                              $size="sm"
                              aria-label={`Excluir ${tx.description}`}
                              onClick={() => deleteTransaction(tx.id)}
                            >
                              <Trash2 size={13} />
                            </Button>
                          </div>
                        </InvoiceItemRow>
                      ))
                    )}
                  </InvoiceItemsList>
                )}
              </CreditCardBox>
            );
          })}
        </CardsGrid>
      )}

      <Card>
        <SectionHeader>
          <SectionTitle>Adicionar Cartão de Crédito</SectionTitle>
        </SectionHeader>

        <form onSubmit={handleSubmit}>
          <FormGrid $columns={3}>
            <FormField>
              <Label htmlFor="card-name">Nome do Cartão</Label>
              <Input
                id="card-name"
                placeholder="Ex.: Nubank, Itaú Black..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </FormField>

            <FormField>
              <Label htmlFor="card-limit">Limite (R$)</Label>
              <Input
                id="card-limit"
                type="number"
                step="0.01"
                value={limit}
                onChange={(e) => setLimit(e.target.value)}
                required
              />
            </FormField>

            <FormField>
              <Label htmlFor="card-wallet">Conta para Pagamento</Label>
              <Select
                id="card-wallet"
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
              >
                {state.wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </Select>
            </FormField>

            <FormField>
              <Label htmlFor="card-closing">Dia de Fechamento</Label>
              <Input
                id="card-closing"
                type="number"
                min={1}
                max={31}
                value={closingDay}
                onChange={(e) => setClosingDay(e.target.value)}
              />
            </FormField>

            <FormField>
              <Label htmlFor="card-due">Dia de Vencimento</Label>
              <Input
                id="card-due"
                type="number"
                min={1}
                max={31}
                value={dueDay}
                onChange={(e) => setDueDay(e.target.value)}
              />
            </FormField>

            <FormField>
              <Label htmlFor="card-color">Cor</Label>
              <Input
                id="card-color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                style={{ height: 42, padding: 4 }}
              />
            </FormField>
          </FormGrid>

          <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit">
              <Plus size={16} /> Salvar Cartão
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
