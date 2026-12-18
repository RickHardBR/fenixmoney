import React, { useEffect, useState } from 'react';
import styled from 'styled-components';
import { PlusCircle, X } from 'lucide-react';
import { Transaction } from '../types/finance';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/format';
import { Button, FormField, Input, Label } from './ui/Primitives';

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(5, 8, 14, 0.75);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  z-index: 55;

  @media (max-width: 600px) {
    align-items: flex-end;
    padding: 0;
  }
`;

const ModalCard = styled.div`
  width: 100%;
  max-width: 440px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.xl};
  padding: 22px;
  box-shadow: ${({ theme }) => theme.shadows.modal};

  @media (max-width: 600px) {
    max-width: 100%;
    border-radius: 20px 20px 0 0;
    border-bottom: none;
    padding: 18px 16px calc(22px + env(safe-area-inset-bottom));
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
`;

const PreviewBox = styled.div`
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.borderSubtle};
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 14px;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Footer = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 6px;

  @media (max-width: 600px) {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }
`;

interface AddAmountModalProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export const AddAmountModal: React.FC<AddAmountModalProps> = ({
  transaction,
  onClose,
}) => {
  const { addAmountToTransaction } = useFinance();
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    if (transaction) {
      setDelta('');
      setReason('');
    }
  }, [transaction]);

  if (!transaction) return null;

  const numericDelta = Number(delta.replace(',', '.'));
  const validDelta = !Number.isNaN(numericDelta) && numericDelta > 0 ? numericDelta : 0;
  const previewTotal = transaction.amount + validDelta;

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (validDelta <= 0) return;
    addAmountToTransaction(transaction.id, validDelta, reason);
    onClose();
  };

  return (
    <Overlay role="dialog" aria-modal="true" aria-label="Acrescentar valor ao lançamento">
      <ModalCard>
        <Header>
          <h2 style={{ fontSize: 16, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
            <PlusCircle size={18} color="#f97316" />
            Acrescentar Valor
          </h2>
          <Button $variant="ghost" $size="sm" aria-label="Fechar" onClick={onClose}>
            <X size={18} />
          </Button>
        </Header>

        <div style={{ fontSize: 13, color: '#9aa5b8', marginBottom: 12 }}>
          Lançamento: <strong style={{ color: '#f3f5f9' }}>{transaction.description}</strong>
        </div>

        <PreviewBox>
          <div>
            <div style={{ fontSize: 11, color: '#9aa5b8' }}>Valor Atual</div>
            <strong>{formatCurrency(transaction.amount)}</strong>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 11, color: '#9aa5b8' }}>Novo Total</div>
            <strong style={{ color: '#fbbf24', fontSize: 16 }}>
              {formatCurrency(previewTotal)}
            </strong>
          </div>
        </PreviewBox>

        <Form onSubmit={handleSubmit}>
          <FormField>
            <Label htmlFor="add-delta-amount">Valor a Acrescentar (R$)</Label>
            <Input
              id="add-delta-amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Ex.: 85,50"
              value={delta}
              onChange={(e) => setDelta(e.target.value)}
              required
            />
          </FormField>

          <FormField>
            <Label htmlFor="add-delta-reason">Motivo / Item (opcional)</Label>
            <Input
              id="add-delta-reason"
              placeholder="Ex.: Compra extra antes do fechamento..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </FormField>

          <Footer>
            <Button type="button" $variant="secondary" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit">Somar ao Valor</Button>
          </Footer>
        </Form>
      </ModalCard>
    </Overlay>
  );
};
