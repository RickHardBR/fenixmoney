import React, { useState } from 'react';
import styled from 'styled-components';
import { CheckCircle2, CreditCard as CardIcon, Plus, Trash2 } from 'lucide-react';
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

export const CardsView: React.FC = () => {
  const { state, selectedMonth, addCreditCard, deleteCreditCard, payCardInvoice } = useFinance();

  const [name, setName] = useState('');
  const [limit, setLimit] = useState('3000');
  const [closingDay, setClosingDay] = useState('5');
  const [dueDay, setDueDay] = useState('12');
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
            const monthTxs = state.transactions.filter(
              (tx) => tx.creditCardId === card.id && tx.date.startsWith(selectedMonth)
            );
            const invoiceTotal = monthTxs.reduce((sum, tx) => sum + tx.amount, 0);
            const pendingInvoice = monthTxs
              .filter((tx) => tx.status === 'pending')
              .reduce((sum, tx) => sum + tx.amount, 0);
            const totalPendingLimitUsed = state.transactions
              .filter((tx) => tx.creditCardId === card.id && tx.status === 'pending')
              .reduce((sum, tx) => sum + tx.amount, 0);
            const available = Math.max(0, card.limit - totalPendingLimitUsed);
            const usagePercent = card.limit > 0 ? (totalPendingLimitUsed / card.limit) * 100 : 0;

            return (
              <CreditCardBox key={card.id} $accent={card.color}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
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
                    <div style={{ fontSize: 12, color: '#9aa5b8' }}>Fatura do Mês</div>
                    <strong style={{ fontSize: 22 }}>{formatCurrency(invoiceTotal)}</strong>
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
                    }}
                  >
                    <span>
                      Fecha dia {card.closingDay} • Vence dia {card.dueDay}
                    </span>
                    <span>Limite total: {formatCurrency(card.limit)}</span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <Button
                    $variant="success"
                    $size="sm"
                    disabled={pendingInvoice === 0}
                    onClick={() => payCardInvoice(card.id, selectedMonth)}
                  >
                    <CheckCircle2 size={14} /> Pagar Fatura do Mês
                  </Button>
                  <Button
                    $variant="danger"
                    $size="sm"
                    aria-label={`Excluir cartão ${card.name}`}
                    onClick={() => deleteCreditCard(card.id)}
                  >
                    <Trash2 size={14} />
                  </Button>
                </div>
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
