import React, { useRef } from 'react';
import styled from 'styled-components';
import {
  ArrowLeftRight,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudUpload,
  CreditCard,
  Download,
  Flame,
  LayoutDashboard,
  LogOut,
  PieChart,
  Plus,
  Upload,
  Wallet as WalletIcon,
} from 'lucide-react';
import { ActiveTab } from '../types/finance';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { formatMonthLabel, shiftMonthKey } from '../utils/format';
import { Button } from './ui/Primitives';

const Shell = styled.div`
  display: flex;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.bg};
`;

const Sidebar = styled.aside`
  width: 250px;
  background: ${({ theme }) => theme.colors.surface};
  border-right: 1px solid ${({ theme }) => theme.colors.border};
  padding: 20px 14px;
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: sticky;
  top: 0;
  height: 100vh;

  @media (max-width: 900px) {
    display: none;
  }
`;

const Brand = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 10px;
`;

const BrandLogo = styled.div`
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(135deg, #f97316, #fbbf24);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0c0f16;
  box-shadow: 0 6px 18px rgba(249, 115, 22, 0.35);
`;

const BrandTitle = styled.div`
  font-size: 18px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: ${({ theme }) => theme.colors.text};

  span {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const BrandSubtitle = styled.div`
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textMuted};
`;

const NavList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1;
`;

const NavItem = styled.button<{ $active: boolean }>`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 11px 12px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-size: 13px;
  font-weight: 600;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.text : theme.colors.textSecondary};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.primarySoft : 'transparent'};
  border: 1px solid
    ${({ $active }) =>
    $active ? 'rgba(249, 115, 22, 0.35)' : 'transparent'};
  transition: all 0.15s ease;
  text-align: left;

  svg {
    color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textMuted};
  }

  &:hover {
    background: ${({ $active, theme }) =>
    $active ? theme.colors.primarySoft : theme.colors.surfaceHover};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const SidebarFooter = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  padding-top: 14px;
`;

const MainArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding-bottom: 80px;

  @media (min-width: 901px) {
    padding-bottom: 24px;
  }
`;

const TopBar = styled.header`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 24px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
  background: rgba(12, 15, 22, 0.85);
  backdrop-filter: blur(10px);
  position: sticky;
  top: 0;
  z-index: 20;
  flex-wrap: wrap;

  @media (max-width: 600px) {
    padding: 12px 16px;
  }
`;

const MonthSelector = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.full};
  padding: 4px 8px;
`;

const MonthButton = styled.button`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.textSecondary};

  &:hover {
    background: ${({ theme }) => theme.colors.surfaceHover};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const MonthLabel = styled.span`
  min-width: 136px;
  text-align: center;
  font-weight: 700;
  font-size: 13px;
  color: ${({ theme }) => theme.colors.text};
`;

const TopActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const Content = styled.main`
  padding: 24px;
  max-width: 1360px;
  width: 100%;
  margin: 0 auto;

  @media (max-width: 600px) {
    padding: 16px;
  }
`;

const MobileNav = styled.nav`
  display: none;

  @media (max-width: 900px) {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: ${({ theme }) => theme.colors.surface};
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    padding: 6px 4px;
    z-index: 30;
  }
`;

const MobileNavButton = styled.button<{ $active: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 3px;
  padding: 6px 2px;
  font-size: 10px;
  font-weight: 600;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textMuted};
`;

const HiddenFileInput = styled.input`
  display: none;
`;

const CloudStatusBox = styled.div`
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const SyncBanner = styled.div`
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.primarySoft};
  border: 1px solid rgba(249, 115, 22, 0.4);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
`;

const ErrorBanner = styled.div`
  margin-bottom: 16px;
  padding: 10px 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.expenseSoft};
  color: ${({ theme }) => theme.colors.expense};
  font-size: 12px;
`;

interface AppLayoutProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenNewTransaction: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: ActiveTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Visão Geral', shortLabel: 'Início', icon: <LayoutDashboard size={18} /> },
  { id: 'transactions', label: 'Lançamentos', shortLabel: 'Extrato', icon: <ArrowLeftRight size={18} /> },
  { id: 'bills', label: 'A Pagar e Receber', shortLabel: 'Contas', icon: <CalendarClock size={18} /> },
  { id: 'wallets', label: 'Carteiras', shortLabel: 'Carteiras', icon: <WalletIcon size={18} /> },
  { id: 'cards', label: 'Cartões de Crédito', shortLabel: 'Cartões', icon: <CreditCard size={18} /> },
  { id: 'budgets', label: 'Orçamentos', shortLabel: 'Metas', icon: <PieChart size={18} /> },
];

export const AppLayout: React.FC<AppLayoutProps> = ({
  activeTab,
  onSelectTab,
  onOpenNewTransaction,
  children,
}) => {
  const { user, isCloudEnabled, signOut, exitLocalMode } = useAuth();
  const {
    selectedMonth,
    setSelectedMonth,
    isSyncing,
    syncError,
    localPendingSyncCount,
    syncLocalDataToCloud,
    exportStateJson,
    exportTransactionsCsv,
    importState,
  } = useFinance();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportBackup = () => {
    const json = exportStateJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fenixmoney-backup-${selectedMonth}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleExportCsv = () => {
    const csv = exportTransactionsCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fenixmoney-lancamentos-${selectedMonth}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        importState(String(reader.result ?? ''));
      } catch {
        window.alert('Não foi possível importar o arquivo. Verifique se é um backup válido da FenixMoney.');
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  return (
    <Shell>
      <Sidebar>
        <Brand>
          <BrandLogo>
            <Flame size={22} />
          </BrandLogo>
          <div>
            <BrandTitle>
              Fenix<span>Money</span>
            </BrandTitle>
            <BrandSubtitle>Controle Doméstico</BrandSubtitle>
          </div>
        </Brand>

        <NavList aria-label="Navegação principal">
          {NAV_ITEMS.map((item) => (
            <NavItem
              key={item.id}
              $active={activeTab === item.id}
              onClick={() => onSelectTab(item.id)}
            >
              {item.icon}
              {item.label}
            </NavItem>
          ))}
        </NavList>

        <SidebarFooter>
          {isCloudEnabled && (
            <CloudStatusBox>
              {user ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#10b981', fontWeight: 600 }}>
                    <Cloud size={13} /> Supabase Conectado
                  </div>
                  <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {user.email}
                  </div>
                  <Button $variant="ghost" $size="sm" onClick={() => void signOut()}>
                    <LogOut size={13} /> Sair da Conta
                  </Button>
                </>
              ) : (
                <Button $variant="primary" $size="sm" onClick={exitLocalMode}>
                  <Cloud size={13} /> Conectar ao Supabase
                </Button>
              )}
            </CloudStatusBox>
          )}
          <Button $variant="secondary" $size="sm" onClick={handleExportBackup}>
            <Download size={14} /> Backup JSON
          </Button>
          <Button $variant="ghost" $size="sm" onClick={handleExportCsv}>
            <Download size={14} /> Exportar CSV
          </Button>
          <Button
            $variant="ghost"
            $size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={14} /> Restaurar Backup
          </Button>
          <HiddenFileInput
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportChange}
          />
        </SidebarFooter>
      </Sidebar>

      <MainArea>
        <TopBar>
          <MonthSelector>
            <MonthButton
              aria-label="Mês anterior"
              onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, -1))}
            >
              <ChevronLeft size={16} />
            </MonthButton>
            <MonthLabel>{formatMonthLabel(selectedMonth)}</MonthLabel>
            <MonthButton
              aria-label="Próximo mês"
              onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, 1))}
            >
              <ChevronRight size={16} />
            </MonthButton>
          </MonthSelector>

          <TopActions>
            <Button onClick={onOpenNewTransaction}>
              <Plus size={16} /> Novo Lançamento
            </Button>
          </TopActions>
        </TopBar>

        <Content>
          {syncError && <ErrorBanner>{syncError}</ErrorBanner>}
          {user && localPendingSyncCount > 0 && (
            <SyncBanner>
              <div>
                <strong>{localPendingSyncCount} lançamento(s) local(is) encontrado(s)</strong> no
                navegador. Envie para a sua conta Supabase para manter tudo sincronizado.
              </div>
              <Button
                $size="sm"
                disabled={isSyncing}
                onClick={() => void syncLocalDataToCloud()}
              >
                <CloudUpload size={14} />
                {isSyncing ? 'Sincronizando...' : 'Enviar para o Supabase'}
              </Button>
            </SyncBanner>
          )}
          {children}
        </Content>
      </MainArea>

      <MobileNav aria-label="Navegação mobile">
        {NAV_ITEMS.map((item) => (
          <MobileNavButton
            key={item.id}
            $active={activeTab === item.id}
            onClick={() => onSelectTab(item.id)}
          >
            {item.icon}
            <span>{item.shortLabel}</span>
          </MobileNavButton>
        ))}
      </MobileNav>
    </Shell>
  );
};
