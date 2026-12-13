import React, { useRef, useState } from 'react';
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
  Menu,
  PieChart,
  Plus,
  Smartphone,
  Upload,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import { ActiveTab } from '../types/finance';
import { useAuth } from '../context/AuthContext';
import { useFinance } from '../context/FinanceContext';
import { usePwaInstall } from '../hooks/usePwaInstall';
import { formatMonthLabel, shiftMonthKey } from '../utils/format';
import { Button } from './ui/Primitives';

const Shell = styled.div`
  display: flex;
  min-height: 100vh;
  background: ${({ theme }) => theme.colors.bg};
  overflow-x: hidden;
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

const BrandLogo = styled.div<{ $compact?: boolean }>`
  width: ${({ $compact }) => ($compact ? '32px' : '38px')};
  height: ${({ $compact }) => ($compact ? '32px' : '38px')};
  border-radius: ${({ $compact }) => ($compact ? '10px' : '12px')};
  background: linear-gradient(135deg, #f97316, #fbbf24);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0c0f16;
  box-shadow: 0 6px 18px rgba(249, 115, 22, 0.35);
  flex-shrink: 0;
`;

const BrandTitle = styled.div<{ $compact?: boolean }>`
  font-size: ${({ $compact }) => ($compact ? '16px' : '18px')};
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
  padding-bottom: calc(104px + env(safe-area-inset-bottom));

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
  background: rgba(12, 15, 22, 0.9);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 20;

  @media (max-width: 900px) {
    flex-direction: column;
    align-items: stretch;
    gap: 10px;
    padding: 12px 16px;
  }
`;

const MobileHeaderRow = styled.div`
  display: none;

  @media (max-width: 900px) {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
`;

const MobileBrandGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const MobileHeaderActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const IconButton = styled.button`
  width: 38px;
  height: 38px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${({ theme }) => theme.colors.text};

  &:active {
    background: ${({ theme }) => theme.colors.surfaceHover};
  }
`;

const MonthSelector = styled.div`
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.full};
  padding: 4px 8px;

  @media (max-width: 900px) {
    width: 100%;
    padding: 5px 10px;
  }
`;

const MonthButton = styled.button`
  width: 32px;
  height: 32px;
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

const DesktopTopActions = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  @media (max-width: 900px) {
    display: none;
  }
`;

const Content = styled.main`
  padding: 24px;
  max-width: 1360px;
  width: 100%;
  margin: 0 auto;

  @media (max-width: 600px) {
    padding: 14px 12px;
  }
`;

const MobileNav = styled.nav`
  display: none;

  @media (max-width: 900px) {
    display: grid;
    grid-template-columns: repeat(6, minmax(0, 1fr));
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    background: rgba(20, 25, 35, 0.96);
    backdrop-filter: blur(12px);
    border-top: 1px solid ${({ theme }) => theme.colors.border};
    padding: 6px 4px calc(8px + env(safe-area-inset-bottom));
    z-index: 30;
  }
`;

const MobileNavButton = styled.button<{ $active: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 3px;
  min-height: 48px;
  padding: 4px 2px;
  border-radius: 10px;
  font-size: 10px;
  font-weight: 600;
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textMuted};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.primarySoft : 'transparent'};

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    max-width: 100%;
  }
`;

const MobileFab = styled.button`
  display: none;

  @media (max-width: 900px) {
    display: flex;
    align-items: center;
    justify-content: center;
    position: fixed;
    right: 16px;
    bottom: calc(74px + env(safe-area-inset-bottom));
    width: 54px;
    height: 54px;
    border-radius: 50%;
    background: linear-gradient(135deg, #f97316, #ea580c);
    color: #ffffff;
    box-shadow: 0 10px 26px rgba(249, 115, 22, 0.45);
    z-index: 35;

    &:active {
      transform: scale(0.95);
    }
  }
`;

const DrawerBackdrop = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(5, 8, 14, 0.72);
  backdrop-filter: blur(4px);
  z-index: 60;
  display: flex;
  justify-content: flex-end;
`;

const DrawerPanel = styled.div`
  width: min(300px, 86vw);
  height: 100%;
  background: ${({ theme }) => theme.colors.surface};
  border-left: 1px solid ${({ theme }) => theme.colors.border};
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  overflow-y: auto;
`;

const DrawerHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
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
  padding: 12px 14px;
  border-radius: ${({ theme }) => theme.radii.md};
  background: ${({ theme }) => theme.colors.primarySoft};
  border: 1px solid rgba(249, 115, 22, 0.4);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 13px;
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
  const { canPromptInstall, isIosInstallable, promptInstall } = usePwaInstall();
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const renderAccountAndBackup = () => (
    <>
      {canPromptInstall && (
        <Button
          $variant="primary"
          $size="sm"
          onClick={() => {
            setMobileMenuOpen(false);
            void promptInstall();
          }}
        >
          <Smartphone size={14} /> Instalar App no Celular
        </Button>
      )}
      {isIosInstallable && (
        <CloudStatusBox>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#fbbf24', fontWeight: 600 }}>
            <Smartphone size={13} /> Instalar no iPhone
          </div>
          <div>
            Toque em <strong>Compartilhar</strong> no Safari e depois em{' '}
            <strong>Adicionar à Tela de Início</strong>.
          </div>
        </CloudStatusBox>
      )}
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
              <Button
                $variant="ghost"
                $size="sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  void signOut();
                }}
              >
                <LogOut size={13} /> Sair da Conta
              </Button>
            </>
          ) : (
            <Button
              $variant="primary"
              $size="sm"
              onClick={() => {
                setMobileMenuOpen(false);
                exitLocalMode();
              }}
            >
              <Cloud size={13} /> Conectar ao Supabase
            </Button>
          )}
        </CloudStatusBox>
      )}
      <Button
        $variant="secondary"
        $size="sm"
        onClick={() => {
          setMobileMenuOpen(false);
          handleExportBackup();
        }}
      >
        <Download size={14} /> Backup JSON
      </Button>
      <Button
        $variant="ghost"
        $size="sm"
        onClick={() => {
          setMobileMenuOpen(false);
          handleExportCsv();
        }}
      >
        <Download size={14} /> Exportar CSV
      </Button>
      <Button
        $variant="ghost"
        $size="sm"
        onClick={() => {
          setMobileMenuOpen(false);
          fileInputRef.current?.click();
        }}
      >
        <Upload size={14} /> Restaurar Backup
      </Button>
    </>
  );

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

        <SidebarFooter>{renderAccountAndBackup()}</SidebarFooter>
      </Sidebar>

      <HiddenFileInput
        ref={fileInputRef}
        type="file"
        accept="application/json"
        onChange={handleImportChange}
      />

      <MainArea>
        <TopBar>
          <MobileHeaderRow>
            <MobileBrandGroup>
              <BrandLogo $compact>
                <Flame size={18} />
              </BrandLogo>
              <BrandTitle $compact>
                Fenix<span>Money</span>
              </BrandTitle>
            </MobileBrandGroup>

            <MobileHeaderActions>
              {canPromptInstall && (
                <Button
                  $variant="primary"
                  $size="sm"
                  onClick={() => void promptInstall()}
                >
                  <Smartphone size={14} /> Instalar
                </Button>
              )}
              {isCloudEnabled && user && (
                <span
                  title="Supabase conectado"
                  style={{ display: 'inline-flex', alignItems: 'center', color: '#10b981' }}
                >
                  <Cloud size={18} />
                </span>
              )}
              <IconButton
                aria-label="Abrir menu da conta"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu size={19} />
              </IconButton>
            </MobileHeaderActions>
          </MobileHeaderRow>

          <MonthSelector>
            <MonthButton
              aria-label="Mês anterior"
              onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, -1))}
            >
              <ChevronLeft size={18} />
            </MonthButton>
            <MonthLabel>{formatMonthLabel(selectedMonth)}</MonthLabel>
            <MonthButton
              aria-label="Próximo mês"
              onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, 1))}
            >
              <ChevronRight size={18} />
            </MonthButton>
          </MonthSelector>

          <DesktopTopActions>
            <Button onClick={onOpenNewTransaction}>
              <Plus size={16} /> Novo Lançamento
            </Button>
          </DesktopTopActions>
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

      <MobileFab
        aria-label="Adicionar novo lançamento"
        onClick={onOpenNewTransaction}
      >
        <Plus size={26} />
      </MobileFab>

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

      {mobileMenuOpen && (
        <DrawerBackdrop onClick={() => setMobileMenuOpen(false)}>
          <DrawerPanel onClick={(e) => e.stopPropagation()}>
            <DrawerHeader>
              <MobileBrandGroup>
                <BrandLogo $compact>
                  <Flame size={18} />
                </BrandLogo>
                <BrandTitle $compact>
                  Fenix<span>Money</span>
                </BrandTitle>
              </MobileBrandGroup>
              <IconButton
                aria-label="Fechar menu"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X size={18} />
              </IconButton>
            </DrawerHeader>
            {renderAccountAndBackup()}
          </DrawerPanel>
        </DrawerBackdrop>
      )}
    </Shell>
  );
};
