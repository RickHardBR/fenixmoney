import React, { useState } from 'react';
import { ThemeProvider } from 'styled-components';
import { ActiveTab } from './types/finance';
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

const FenixMoneyShell: React.FC = () => {
  const { user, loading, isCloudEnabled, useLocalOnly } = useAuth();
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);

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
        onOpenNewTransaction={() => setIsModalOpen(true)}
      >
        {activeTab === 'dashboard' && (
          <Dashboard onNavigateBills={() => setActiveTab('bills')} />
        )}
        {activeTab === 'transactions' && <TransactionsView />}
        {activeTab === 'bills' && <BillsView />}
        {activeTab === 'wallets' && <WalletsView />}
        {activeTab === 'cards' && <CardsView />}
        {activeTab === 'budgets' && <BudgetsView />}
      </AppLayout>

      <TransactionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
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
