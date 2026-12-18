import React, { useState } from 'react';
import { ThemeProvider } from 'styled-components';
import { ActiveTab, Transaction } from './types/finance';
import { theme } from './styles/theme';
import { GlobalStyle } from './styles/GlobalStyle';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FinanceProvider } from './context/FinanceContext';
import { AppLayout } from './components/AppLayout';
import { AuthScreen } from './components/AuthScreen';
import { Dashboard } from './components/Dashboard';
import { TransactionsView } from './components/TransactionsView';
import { BillsView } from './components/BillsView';
import { WalletsView } from './components/WalletsView';
import { CardsView } from './components/CardsView';
import { BudgetsView } from './components/BudgetsView';
import { TransactionModal } from './components/TransactionModal';
import { AddAmountModal } from './components/AddAmountModal';

const FenixMoneyShell: React.FC = () => {
  const { user, loading, isCloudEnabled, useLocalOnly } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [defaultCardId, setDefaultCardId] = useState<string | undefined>(undefined);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
  const [addingAmountTransaction, setAddingAmountTransaction] = useState<Transaction | null>(null);

  const openNewModal = (cardId?: string) => {
    setEditingTransaction(null);
    setDefaultCardId(cardId);
    setIsModalOpen(true);
  };

  const openEditModal = (tx: Transaction) => {
    setDefaultCardId(undefined);
    setEditingTransaction(tx);
    setIsModalOpen(true);
  };

  const closeTransactionModal = () => {
    setIsModalOpen(false);
    setEditingTransaction(null);
    setDefaultCardId(undefined);
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#9aa5b8',
        }}
      >
        Conectando à FenixMoney...
      </div>
    );
  }

  if (isCloudEnabled && !user && !useLocalOnly) {
    return <AuthScreen />;
  }

  return (
    <FinanceProvider>
      <AppLayout
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenNewTransaction={() => openNewModal()}
      >
        {activeTab === 'dashboard' && (
          <Dashboard onNavigateBills={() => setActiveTab('bills')} />
        )}
        {activeTab === 'transactions' && (
          <TransactionsView
            onEditTransaction={openEditModal}
            onAddAmountTransaction={setAddingAmountTransaction}
          />
        )}
        {activeTab === 'bills' && (
          <BillsView
            onEditTransaction={openEditModal}
            onAddAmountTransaction={setAddingAmountTransaction}
          />
        )}
        {activeTab === 'wallets' && <WalletsView />}
        {activeTab === 'cards' && (
          <CardsView
            onNewCardTransaction={(cardId) => openNewModal(cardId)}
            onEditTransaction={openEditModal}
            onAddAmountTransaction={setAddingAmountTransaction}
          />
        )}
        {activeTab === 'budgets' && <BudgetsView />}
      </AppLayout>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={closeTransactionModal}
        defaultCardId={defaultCardId}
        editingTransaction={editingTransaction}
      />

      <AddAmountModal
        transaction={addingAmountTransaction}
        onClose={() => setAddingAmountTransaction(null)}
      />
    </FinanceProvider>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <AuthProvider>
        <FenixMoneyShell />
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
