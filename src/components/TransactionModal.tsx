import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { X } from 'lucide-react';
import {
  PaymentMethod,
  Transaction,
  TransactionStatus,
  TransactionType,
} from '../types/finance';
import { useFinance } from '../context/FinanceContext';
import { getTodayIso } from '../utils/format';
import {
  Button,
  FormField,
  FormGrid,
  Input,
  Label,
  Select,
} from './ui/Primitives';

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(5, 8, 14, 0.75);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 50;

  @media (max-width: 600px) {
    align-items: flex-end;
    padding: 0;
  }
`;

const ModalCard = styled.div`
  width: 100%;
  max-width: 560px;
  max-height: 92vh;
  overflow-y: auto;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 24px;
  box-shadow: ${({ theme }) => theme.shadows.modal};

  @media (max-width: 600px) {
    max-width: 100%;
    max-height: 92dvh;
    border-radius: 20px 20px 0 0;
    border-bottom: none;
    padding: 18px 16px calc(22px + env(safe-area-inset-bottom));
  }
`;

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 18px;
`;

const ModalTitle = styled.h2`
  font-size: 18px;
  font-weight: 700;
`;

const TypeSwitcher = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 16px;
`;

const TypeButton = styled.button<{ $active: boolean; $tone: 'expense' | 'income' | 'transfer' }>`
  padding: 10px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-weight: 700;
  font-size: 13px;
  border: 1px solid
    ${({ $active, $tone, theme }) => {
    if (!$active) return theme.colors.border;
    if ($tone === 'income') return theme.colors.income;
    if ($tone === 'expense') return theme.colors.expense;
    return theme.colors.transfer;
  }};
  background: ${({ $active, $tone, theme }) => {
    if (!$active) return theme.colors.bg;
    if ($tone === 'income') return theme.colors.incomeSoft;
    if ($tone === 'expense') return theme.colors.expenseSoft;
    return theme.colors.transferSoft;
  }};
  color: ${({ $active, $tone, theme }) => {
    if (!$active) return theme.colors.textSecondary;
    if ($tone === 'income') return theme.colors.income;
    if ($tone === 'expense') return theme.colors.expense;
    return theme.colors.transfer;
  }};
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 14px;
`;

const TextArea = styled.textarea`
  width: 100%;
  min-height: 68px;
  resize: vertical;
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  padding: 10px 12px;
  color: ${({ theme }) => theme.colors.text};
  outline: none;

  @media (max-width: 600px) {
    font-size: 16px;
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

const CheckboxRow = styled.label`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
  cursor: pointer;
`;

const Footer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 8px;

  @media (max-width: 600px) {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
`;

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultType?: TransactionType;
  defaultCardId?: string;
  editingTransaction?: Transaction | null;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  defaultType = 'expense',
  defaultCardId,
  editingTransaction = null,
}) => {
  const { state, addTransaction, updateTransaction } = useFinance();
  const isEditing = Boolean(editingTransaction);

  const [type, setType] = useState<TransactionType>(defaultType);
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayIso());
  const [status, setStatus] = useState<TransactionStatus>('paid');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [walletId, setWalletId] = useState(state.wallets[0]?.id ?? '');
  const [destinationWalletId, setDestinationWalletId] = useState(
    state.wallets[1]?.id ?? state.wallets[0]?.id ?? ''
  );
  const [creditCardId, setCreditCardId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [person, setPerson] = useState('');
  const [notes, setNotes] = useState('');
  const [installments, setInstallments] = useState(1);
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringMonths, setRecurringMonths] = useState(6);

  const filteredCategories = state.categories.filter(
    (cat) => cat.type === (type === 'income' ? 'income' : 'expense')
  );

  useEffect(() => {
    if (!isOpen) return;

    if (editingTransaction) {
      setType(editingTransaction.type);
      setDescription(editingTransaction.description);
      setAmount(String(editingTransaction.amount));
      setDate(editingTransaction.date);
      setStatus(editingTransaction.status);
      setPaymentMethod(editingTransaction.paymentMethod);
      setWalletId(editingTransaction.walletId);
      setDestinationWalletId(
        editingTransaction.destinationWalletId ?? state.wallets[1]?.id ?? state.wallets[0]?.id ?? ''
      );
      setCreditCardId(editingTransaction.creditCardId ?? '');
      setCategoryId(editingTransaction.categoryId);
      setPerson(editingTransaction.person ?? '');
      setNotes(editingTransaction.notes ?? '');
      setInstallments(1);
      setIsRecurring(Boolean(editingTransaction.isRecurring));
      return;
    }

    setType(defaultType);
    setDate(getTodayIso());
    setDescription('');
    setAmount('');
    setPerson('');
    setNotes('');
    setInstallments(1);
    setIsRecurring(false);
    setWalletId(state.wallets[0]?.id ?? '');
    setDestinationWalletId(state.wallets[1]?.id ?? state.wallets[0]?.id ?? '');

    if (defaultCardId) {
      setPaymentMethod('credit');
      setCreditCardId(defaultCardId);
      setStatus('pending');
    } else {
      setPaymentMethod('pix');
      setCreditCardId('');
      setStatus('paid');
    }
  }, [isOpen, defaultType, defaultCardId, editingTransaction, state.wallets]);

  useEffect(() => {
    const firstCat = filteredCategories[0]?.id ?? '';
    if (!filteredCategories.some((c) => c.id === categoryId)) {
      setCategoryId(firstCat);
    }
  }, [type, filteredCategories, categoryId]);

  if (!isOpen) return null;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const numericAmount = Number(amount.replace(',', '.'));
    if (!description.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      return;
    }

    const resolvedCardId =
      type === 'expense' && paymentMethod === 'credit' && creditCardId
        ? creditCardId
        : undefined;

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, {
        description: description.trim(),
        amount: numericAmount,
        type,
        status,
        date,
        categoryId: type === 'transfer' ? 'cat_outros_exp' : categoryId,
        walletId,
        destinationWalletId: type === 'transfer' ? destinationWalletId : undefined,
        creditCardId: resolvedCardId,
        paymentMethod: type === 'transfer' ? 'transfer' : paymentMethod,
        person: person.trim() || undefined,
        notes: notes.trim() || undefined,
      });
    } else {
      addTransaction({
        description: description.trim(),
        amount: numericAmount,
        type,
        status,
        date,
        categoryId: type === 'transfer' ? 'cat_outros_exp' : categoryId,
        walletId,
        destinationWalletId: type === 'transfer' ? destinationWalletId : undefined,
        creditCardId: resolvedCardId,
        paymentMethod: type === 'transfer' ? 'transfer' : paymentMethod,
        person,
        notes,
        installments: type !== 'transfer' ? installments : 1,
        isRecurring: type !== 'transfer' ? isRecurring : false,
        recurringMonths,
      });
    }

    onClose();
  };

  return (
    <Overlay
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Editar Lançamento' : 'Novo Lançamento'}
    >
      <ModalCard>
        <ModalHeader>
          <ModalTitle>{isEditing ? 'Editar Lançamento' : 'Novo Lançamento'}</ModalTitle>
          <Button $variant="ghost" $size="sm" aria-label="Fechar modal" onClick={onClose}>
            <X size={18} />
          </Button>
        </ModalHeader>

        <TypeSwitcher>
          <TypeButton
            type="button"
            $active={type === 'expense'}
            $tone="expense"
            onClick={() => setType('expense')}
          >
            Despesa
          </TypeButton>
          <TypeButton
            type="button"
            $active={type === 'income'}
            $tone="income"
            onClick={() => setType('income')}
          >
            Receita
          </TypeButton>
          <TypeButton
            type="button"
            $active={type === 'transfer'}
            $tone="transfer"
            onClick={() => setType('transfer')}
          >
            Transferência
          </TypeButton>
        </TypeSwitcher>

        <Form onSubmit={handleSubmit}>
          <FormField>
            <Label htmlFor="tx-description">Descrição</Label>
            <Input
              id="tx-description"
              placeholder="Ex.: Supermercado, Aluguel, Freela..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </FormField>

          <FormGrid>
            <FormField>
              <Label htmlFor="tx-amount">Valor Total (R$)</Label>
              <Input
                id="tx-amount"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </FormField>

            <FormField>
              <Label htmlFor="tx-date">Data da Compra / Vencimento</Label>
              <Input
                id="tx-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </FormField>
          </FormGrid>

          <FormGrid>
            <FormField>
              <Label htmlFor="tx-status">Situação</Label>
              <Select
                id="tx-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TransactionStatus)}
              >
                <option value="paid">
                  {type === 'income' ? 'Recebido' : 'Pago / Efetivado'}
                </option>
                <option value="pending">
                  {type === 'income' ? 'A Receber (Pendente)' : 'A Pagar (Pendente)'}
                </option>
              </Select>
            </FormField>

            {type !== 'transfer' ? (
              <FormField>
                <Label htmlFor="tx-category">Categoria</Label>
                <Select
                  id="tx-category"
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  {filteredCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </FormField>
            ) : (
              <FormField>
                <Label htmlFor="tx-dest-wallet">Carteira de Destino</Label>
                <Select
                  id="tx-dest-wallet"
                  value={destinationWalletId}
                  onChange={(e) => setDestinationWalletId(e.target.value)}
                >
                  {state.wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </Select>
              </FormField>
            )}
          </FormGrid>

          <FormGrid>
            <FormField>
              <Label htmlFor="tx-wallet">
                {type === 'transfer' ? 'Carteira de Origem' : 'Carteira / Conta'}
              </Label>
              <Select
                id="tx-wallet"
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

            {type !== 'transfer' && (
              <FormField>
                <Label htmlFor="tx-method">Forma de Pagamento</Label>
                <Select
                  id="tx-method"
                  value={paymentMethod}
                  onChange={(e) => {
                    const next = e.target.value as PaymentMethod;
                    setPaymentMethod(next);
                    if (next === 'credit' && state.creditCards[0]) {
                      setCreditCardId(creditCardId || state.creditCards[0].id);
                      if (!isEditing) setStatus('pending');
                    } else {
                      setCreditCardId('');
                    }
                  }}
                >
                  <option value="pix">Pix</option>
                  <option value="debit">Cartão de Débito</option>
                  {type === 'expense' && <option value="credit">Cartão de Crédito</option>}
                  <option value="cash">Dinheiro</option>
                  <option value="boleto">Boleto</option>
                  <option value="transfer">Transferência</option>
                </Select>
              </FormField>
            )}
          </FormGrid>

          {type === 'expense' && paymentMethod === 'credit' && state.creditCards.length > 0 && (
            <FormField>
              <Label htmlFor="tx-card">Cartão de Crédito (agrupa na fatura pelo dia de fechamento)</Label>
              <Select
                id="tx-card"
                value={creditCardId}
                onChange={(e) => setCreditCardId(e.target.value)}
              >
                {state.creditCards.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.name} (fecha dia {card.closingDay} • vence dia {card.dueDay})
                  </option>
                ))}
              </Select>
            </FormField>
          )}

          {type !== 'transfer' && (
            <FormGrid $columns={isEditing ? 1 : 2}>
              <FormField>
                <Label htmlFor="tx-person">Pessoa / Contato (opcional)</Label>
                <Input
                  id="tx-person"
                  placeholder="Ex.: Cliente, Cônjuge, Amigo..."
                  value={person}
                  onChange={(e) => setPerson(e.target.value)}
                />
              </FormField>

              {!isEditing && (
                <FormField>
                  <Label htmlFor="tx-installments">Parcelas</Label>
                  <Input
                    id="tx-installments"
                    type="number"
                    min={1}
                    max={48}
                    value={installments}
                    disabled={isRecurring}
                    onChange={(e) => setInstallments(Math.max(1, Number(e.target.value)))}
                  />
                </FormField>
              )}
            </FormGrid>
          )}

          <FormField>
            <Label htmlFor="tx-notes">Observações / Histórico de Acréscimos (opcional)</Label>
            <TextArea
              id="tx-notes"
              placeholder="Detalhes adicionais..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </FormField>

          {!isEditing && type !== 'transfer' && installments === 1 && (
            <FormGrid>
              <CheckboxRow>
                <input
                  type="checkbox"
                  checked={isRecurring}
                  onChange={(e) => setIsRecurring(e.target.checked)}
                />
                Repetir mensalmente (conta fixa)
              </CheckboxRow>

              {isRecurring && (
                <FormField>
                  <Label htmlFor="tx-rec-months">Quantos meses gerar?</Label>
                  <Input
                    id="tx-rec-months"
                    type="number"
                    min={2}
                    max={24}
                    value={recurringMonths}
                    onChange={(e) => setRecurringMonths(Math.max(2, Number(e.target.value)))}
                  />
                </FormField>
              )}
            </FormGrid>
          )}

          <Footer>
            <Button type="button" $variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">
              {isEditing ? 'Salvar Alterações' : 'Salvar Lançamento'}
            </Button>
          </Footer>
        </Form>
      </ModalCard>
    </Overlay>
  );
};
