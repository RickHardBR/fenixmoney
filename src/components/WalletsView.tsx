import React, { useState } from 'react';
import styled from 'styled-components';
import { Plus, RotateCcw, Trash2, Wallet as WalletIcon } from 'lucide-react';
import { WalletType } from '../types/finance';
import { useFinance } from '../context/FinanceContext';
import { formatCurrency } from '../utils/format';
import {
  Badge,
  Button,
  Card,
  FormField,
  FormGrid,
  Input,
  Label,
  SectionHeader,
  SectionTitle,
  Select,
} from './ui/Primitives';

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
  margin-bottom: 20px;

  @media (max-width: 960px) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

const WalletCard = styled(Card)<{ $accent: string }>`
  border-top: 3px solid ${({ $accent }) => $accent};
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const WalletTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Balance = styled.div`
  font-size: 24px;
  font-weight: 800;
`;

const TYPE_LABELS: Record<WalletType, string> = {
  checking: 'Conta Corrente',
  cash: 'Dinheiro',
  savings: 'Poupança / Reserva',
  investment: 'Investimentos',
};

export const WalletsView: React.FC = () => {
  const {
    state,
    getWalletBalance,
    addWallet,
    deleteWallet,
    resetDemoData,
    clearAllTransactions,
  } = useFinance();

  const [name, setName] = useState('');
  const [type, setType] = useState<WalletType>('checking');
  const [initialBalance, setInitialBalance] = useState('0');
  const [color, setColor] = useState('#f97316');

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    addWallet({
      name: name.trim(),
      type,
      initialBalance: Number(initialBalance) || 0,
      color,
    });
    setName('');
    setInitialBalance('0');
  };

  return (
    <div>
      <Grid>
        {state.wallets.map((wallet) => {
          const balance = getWalletBalance(wallet.id);
          return (
            <WalletCard key={wallet.id} $accent={wallet.color}>
              <WalletTop>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <WalletIcon size={18} color={wallet.color} />
                  <strong>{wallet.name}</strong>
                </div>
                <Badge $tone="neutral">{TYPE_LABELS[wallet.type]}</Badge>
              </WalletTop>

              <Balance>{formatCurrency(balance)}</Balance>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 12, color: '#6b768c' }}>
                  Saldo inicial: {formatCurrency(wallet.initialBalance)}
                </span>
                {state.wallets.length > 1 && (
                  <Button
                    $variant="danger"
                    $size="sm"
                    aria-label={`Remover carteira ${wallet.name}`}
                    onClick={() => deleteWallet(wallet.id)}
                  >
                    <Trash2 size={14} />
                  </Button>
                )}
              </div>
            </WalletCard>
          );
        })}
      </Grid>

      <Card style={{ marginBottom: 16 }}>
        <SectionHeader>
          <SectionTitle>Nova Carteira / Conta</SectionTitle>
        </SectionHeader>

        <form onSubmit={handleCreate}>
          <FormGrid $columns={4}>
            <FormField>
              <Label htmlFor="wallet-name">Nome da Conta</Label>
              <Input
                id="wallet-name"
                placeholder="Ex.: Nubank, Inter, Carteira..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </FormField>

            <FormField>
              <Label htmlFor="wallet-type">Tipo</Label>
              <Select
                id="wallet-type"
                value={type}
                onChange={(e) => setType(e.target.value as WalletType)}
              >
                <option value="checking">Conta Corrente</option>
                <option value="cash">Dinheiro</option>
                <option value="savings">Poupança / Reserva</option>
                <option value="investment">Investimentos</option>
              </Select>
            </FormField>

            <FormField>
              <Label htmlFor="wallet-balance">Saldo Inicial (R$)</Label>
              <Input
                id="wallet-balance"
                type="number"
                step="0.01"
                value={initialBalance}
                onChange={(e) => setInitialBalance(e.target.value)}
              />
            </FormField>

            <FormField>
              <Label htmlFor="wallet-color">Cor</Label>
              <Input
                id="wallet-color"
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                style={{ height: 42, padding: 4 }}
              />
            </FormField>
          </FormGrid>

          <div style={{ marginTop: 14, display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit">
              <Plus size={16} /> Adicionar Carteira
            </Button>
          </div>
        </form>
      </Card>

      <Card>
        <SectionHeader>
          <SectionTitle>Gerenciamento de Dados Locais</SectionTitle>
        </SectionHeader>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Button
            $variant="secondary"
            $size="sm"
            onClick={() => {
              if (window.confirm('Deseja restaurar a configuração inicial zerada (sem lançamentos, orçamentos e cartões)?')) {
                resetDemoData();
              }
            }}
          >
            <RotateCcw size={14} /> Resetar Tudo para Zerado
          </Button>
          <Button
            $variant="danger"
            $size="sm"
            onClick={() => {
              if (window.confirm('Deseja apagar todos os lançamentos e orçamentos para começar zerado?')) {
                clearAllTransactions();
              }
            }}
          >
            <Trash2 size={14} /> Limpar Lançamentos e Orçamentos
          </Button>
        </div>
      </Card>
    </div>
  );
};
