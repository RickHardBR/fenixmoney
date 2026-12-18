import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  Budget,
  CreditCard,
  FinanceState,
  Transaction,
  Wallet,
} from '../types/finance';
import { localFinanceRepository } from '../services/storage';
import { supabaseFinanceRepository } from '../services/supabaseRepository';
import { createInitialFinanceState } from '../data/defaultData';
import { useAuth } from './AuthContext';
import {
  addMonthsToIsoDate,
  formatCurrency,
  formatDate,
  generateId,
  getCurrentMonthKey,
  getTodayIso,
} from '../utils/format';
import { getInvoiceMonthForTransaction } from '../utils/invoice';

export interface NewTransactionInput {
  description: string;
  amount: number;
  type: Transaction['type'];
  status: Transaction['status'];
  date: string;
  categoryId: string;
  walletId: string;
  destinationWalletId?: string;
  creditCardId?: string;
  paymentMethod: Transaction['paymentMethod'];
  person?: string;
  notes?: string;
  isRecurring?: boolean;
  installments?: number;
  recurringMonths?: number;
}

interface FinanceContextValue {
  state: FinanceState;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  isSyncing: boolean;
  syncError: string | null;
  localPendingSyncCount: number;
  syncLocalDataToCloud: () => Promise<void>;
  addTransaction: (input: NewTransactionInput) => void;
  updateTransaction: (id: string, updates: Partial<Transaction>) => void;
  addAmountToTransaction: (id: string, delta: number, reason?: string) => void;
  toggleTransactionStatus: (id: string) => void;
  deleteTransaction: (id: string) => void;
  addWallet: (wallet: Omit<Wallet, 'id'>) => void;
  deleteWallet: (id: string) => void;
  getWalletBalance: (walletId: string) => number;
  addCreditCard: (card: Omit<CreditCard, 'id'>) => void;
  deleteCreditCard: (id: string) => void;
  payCardInvoice: (cardId: string, month: string) => void;
  upsertBudget: (categoryId: string, month: string, limit: number) => void;
  deleteBudget: (id: string) => void;
  importState: (rawJson: string) => void;
  exportStateJson: () => string;
  exportTransactionsCsv: () => string;
  resetDemoData: () => void;
  clearAllTransactions: () => void;
}

const FinanceContext = createContext<FinanceContextValue | undefined>(undefined);

interface FinanceProviderProps {
  children: React.ReactNode;
  initialState?: FinanceState;
}

export const FinanceProvider: React.FC<FinanceProviderProps> = ({
  children,
  initialState,
}) => {
  const { user } = useAuth();
  const isCloudMode = Boolean(user && !initialState);

  const [state, setState] = useState<FinanceState>(() =>
    initialState ? initialState : localFinanceRepository.load()
  );
  const [selectedMonth, setSelectedMonth] = useState<string>(() => getCurrentMonthKey());
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [localPendingSyncCount, setLocalPendingSyncCount] = useState<number>(0);

  // Carrega dados do Supabase quando o usuário entra
  useEffect(() => {
    if (!isCloudMode || !user) {
      setLocalPendingSyncCount(0);
      return;
    }

    let cancelled = false;
    setIsSyncing(true);
    setSyncError(null);

    supabaseFinanceRepository
      .loadUserState(user.id)
      .then((cloudState) => {
        if (cancelled) return;
        setState(cloudState);

        // Verifica se há lançamentos salvos localmente que ainda não estão na nuvem
        const localState = localFinanceRepository.load();
        const cloudTxIds = new Set(cloudState.transactions.map((t) => t.id));
        const unsyncedCount = localState.transactions.filter((t) => !cloudTxIds.has(t.id)).length;
        setLocalPendingSyncCount(unsyncedCount);
      })
      .catch((err) => {
        if (cancelled) return;
        setSyncError(err instanceof Error ? err.message : 'Erro ao carregar dados do Supabase.');
      })
      .finally(() => {
        if (!cancelled) setIsSyncing(false);
      });

    return () => {
      cancelled = true;
    };
  }, [isCloudMode, user]);

  // Salva no localStorage quando está no modo local
  useEffect(() => {
    if (!initialState && !isCloudMode) {
      localFinanceRepository.save(state);
    }
  }, [state, initialState, isCloudMode]);

  const runCloudOp = (op: () => Promise<void>) => {
    if (!isCloudMode || !user) return;
    setSyncError(null);
    op().catch((err) => {
      setSyncError(err instanceof Error ? err.message : 'Erro ao sincronizar com o Supabase.');
    });
  };

  const syncLocalDataToCloud = async () => {
    if (!user) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const localState = localFinanceRepository.load();
      await supabaseFinanceRepository.syncFullState(user.id, localState);
      const reloaded = await supabaseFinanceRepository.loadUserState(user.id);
      setState(reloaded);
      setLocalPendingSyncCount(0);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : 'Falha ao enviar dados locais.');
    } finally {
      setIsSyncing(false);
    }
  };

  const addTransaction = (input: NewTransactionInput) => {
    const createdAt = getTodayIso();
    const totalInstallments =
      input.type !== 'transfer' && input.installments && input.installments > 1
        ? input.installments
        : 1;
    const recurringCount =
      input.isRecurring && totalInstallments === 1
        ? Math.max(1, input.recurringMonths ?? 6)
        : 1;

    const newTransactions: Transaction[] = [];

    if (totalInstallments > 1) {
      const groupId = generateId('grp');
      const installmentAmount = Number((input.amount / totalInstallments).toFixed(2));

      for (let i = 0; i < totalInstallments; i += 1) {
        newTransactions.push({
          id: generateId('tx'),
          description: `${input.description} (${i + 1}/${totalInstallments})`,
          amount: installmentAmount,
          type: input.type,
          status: i === 0 ? input.status : 'pending',
          date: addMonthsToIsoDate(input.date, i),
          categoryId: input.categoryId,
          walletId: input.walletId,
          destinationWalletId: input.destinationWalletId,
          creditCardId: input.creditCardId,
          paymentMethod: input.paymentMethod,
          person: input.person?.trim() || undefined,
          notes: input.notes?.trim() || undefined,
          installmentGroupId: groupId,
          installmentNumber: i + 1,
          installmentTotal: totalInstallments,
          createdAt,
        });
      }
    } else if (recurringCount > 1) {
      for (let i = 0; i < recurringCount; i += 1) {
        newTransactions.push({
          id: generateId('tx'),
          description: input.description,
          amount: input.amount,
          type: input.type,
          status: i === 0 ? input.status : 'pending',
          date: addMonthsToIsoDate(input.date, i),
          categoryId: input.categoryId,
          walletId: input.walletId,
          destinationWalletId: input.destinationWalletId,
          creditCardId: input.creditCardId,
          paymentMethod: input.paymentMethod,
          person: input.person?.trim() || undefined,
          notes: input.notes?.trim() || undefined,
          isRecurring: true,
          createdAt,
        });
      }
    } else {
      newTransactions.push({
        id: generateId('tx'),
        description: input.description,
        amount: input.amount,
        type: input.type,
        status: input.status,
        date: input.date,
        categoryId: input.categoryId,
        walletId: input.walletId,
        destinationWalletId: input.destinationWalletId,
        creditCardId: input.creditCardId,
        paymentMethod: input.paymentMethod,
        person: input.person?.trim() || undefined,
        notes: input.notes?.trim() || undefined,
        isRecurring: input.isRecurring,
        createdAt,
      });
    }

    setState((prev) => ({
      ...prev,
      transactions: [...newTransactions, ...prev.transactions],
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.upsertTransactions(user.id, newTransactions));
    }
  };

  const updateTransaction = (id: string, updates: Partial<Transaction>) => {
    const existing = state.transactions.find((tx) => tx.id === id);
    if (!existing) return;
    const updatedTx: Transaction = { ...existing, ...updates };

    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) => (tx.id === id ? updatedTx : tx)),
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.upsertTransactions(user.id, [updatedTx]));
    }
  };

  const addAmountToTransaction = (id: string, delta: number, reason?: string) => {
    if (Number.isNaN(delta) || delta <= 0) return;
    const existing = state.transactions.find((tx) => tx.id === id);
    if (!existing) return;

    const todayLabel = formatDate(getTodayIso());
    const entry = `[${todayLabel}] +${formatCurrency(delta)}${reason?.trim() ? ` (${reason.trim()})` : ''}`;
    const nextNotes = existing.notes ? `${existing.notes}\n${entry}` : entry;
    const updatedTx: Transaction = {
      ...existing,
      amount: Number((existing.amount + delta).toFixed(2)),
      notes: nextNotes,
    };

    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) => (tx.id === id ? updatedTx : tx)),
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.upsertTransactions(user.id, [updatedTx]));
    }
  };

  const toggleTransactionStatus = (id: string) => {
    const existing = state.transactions.find((tx) => tx.id === id);
    if (!existing) return;
    const toggled: Transaction = {
      ...existing,
      status: existing.status === 'paid' ? 'pending' : 'paid',
    };

    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) => (tx.id === id ? toggled : tx)),
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.upsertTransactions(user.id, [toggled]));
    }
  };

  const deleteTransaction = (id: string) => {
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((tx) => tx.id !== id),
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.deleteTransaction(user.id, id));
    }
  };

  const addWallet = (wallet: Omit<Wallet, 'id'>) => {
    const created: Wallet = { ...wallet, id: generateId('wal') };
    setState((prev) => ({
      ...prev,
      wallets: [...prev.wallets, created],
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.upsertWallet(user.id, created));
    }
  };

  const deleteWallet = (id: string) => {
    setState((prev) => ({
      ...prev,
      wallets: prev.wallets.filter((w) => w.id !== id),
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.deleteWallet(user.id, id));
    }
  };

  const getWalletBalance = (walletId: string): number => {
    const wallet = state.wallets.find((w) => w.id === walletId);
    if (!wallet) return 0;

    return state.transactions.reduce((acc, tx) => {
      if (tx.status !== 'paid') return acc;
      if (tx.type === 'income' && tx.walletId === walletId) {
        return acc + tx.amount;
      }
      if (tx.type === 'expense' && tx.walletId === walletId) {
        return acc - tx.amount;
      }
      if (tx.type === 'transfer') {
        if (tx.walletId === walletId) return acc - tx.amount;
        if (tx.destinationWalletId === walletId) return acc + tx.amount;
      }
      return acc;
    }, wallet.initialBalance);
  };

  const addCreditCard = (card: Omit<CreditCard, 'id'>) => {
    const created: CreditCard = { ...card, id: generateId('card') };
    setState((prev) => ({
      ...prev,
      creditCards: [...prev.creditCards, created],
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.upsertCreditCard(user.id, created));
    }
  };

  const deleteCreditCard = (id: string) => {
    setState((prev) => ({
      ...prev,
      creditCards: prev.creditCards.filter((c) => c.id !== id),
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.deleteCreditCard(user.id, id));
    }
  };

  const payCardInvoice = (cardId: string, month: string) => {
    const card = state.creditCards.find((c) => c.id === cardId);
    const changed: Transaction[] = [];

    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((tx) => {
        const belongsToInvoice =
          tx.creditCardId === cardId &&
          (card
            ? getInvoiceMonthForTransaction(tx.date, card) === month
            : tx.date.startsWith(month));

        if (belongsToInvoice && tx.status !== 'paid') {
          const updated: Transaction = { ...tx, status: 'paid' };
          changed.push(updated);
          return updated;
        }
        return tx;
      }),
    }));

    if (user && changed.length > 0) {
      runCloudOp(() => supabaseFinanceRepository.upsertTransactions(user.id, changed));
    }
  };

  const upsertBudget = (categoryId: string, month: string, limit: number) => {
    const exists = state.budgets.find(
      (b) => b.categoryId === categoryId && b.month === month
    );
    const savedBudget: Budget = exists
      ? { ...exists, limit }
      : { id: generateId('bud'), categoryId, month, limit };

    setState((prev) => ({
      ...prev,
      budgets: exists
        ? prev.budgets.map((b) => (b.id === exists.id ? savedBudget : b))
        : [...prev.budgets, savedBudget],
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.upsertBudget(user.id, savedBudget));
    }
  };

  const deleteBudget = (id: string) => {
    setState((prev) => ({
      ...prev,
      budgets: prev.budgets.filter((b) => b.id !== id),
    }));

    if (user) {
      runCloudOp(() => supabaseFinanceRepository.deleteBudget(user.id, id));
    }
  };

  const importState = (rawJson: string) => {
    const parsed = localFinanceRepository.parseJson(rawJson);
    setState(parsed);
    if (user) {
      runCloudOp(() => supabaseFinanceRepository.syncFullState(user.id, parsed));
    }
  };

  const exportStateJson = () => localFinanceRepository.exportJson(state);

  const exportTransactionsCsv = () => {
    const header = 'Data;Descrição;Tipo;Status;Valor;Categoria;Carteira;Pessoa';
    const rows = state.transactions.map((tx) => {
      const cat = state.categories.find((c) => c.id === tx.categoryId)?.name ?? '';
      const wal = state.wallets.find((w) => w.id === tx.walletId)?.name ?? '';
      const tipo =
        tx.type === 'income' ? 'Receita' : tx.type === 'expense' ? 'Despesa' : 'Transferência';
      const status = tx.status === 'paid' ? 'Liquidado' : 'Pendente';
      return [
        tx.date,
        `"${tx.description.replace(/"/g, '""')}"`,
        tipo,
        status,
        tx.amount.toFixed(2).replace('.', ','),
        cat,
        wal,
        tx.person ?? '',
      ].join(';');
    });
    return [header, ...rows].join('\n');
  };

  const resetDemoData = () => {
    const fresh = createInitialFinanceState();
    setState(fresh);
    if (user) {
      runCloudOp(async () => {
        await supabaseFinanceRepository.clearTransactionsAndBudgets(user.id);
        await supabaseFinanceRepository.syncFullState(user.id, fresh);
      });
    }
  };

  const clearAllTransactions = () => {
    setState((prev) => ({
      ...prev,
      transactions: [],
      budgets: [],
    }));
    if (user) {
      runCloudOp(() => supabaseFinanceRepository.clearTransactionsAndBudgets(user.id));
    }
  };

  const value = useMemo(
    () => ({
      state,
      selectedMonth,
      setSelectedMonth,
      isSyncing,
      syncError,
      localPendingSyncCount,
      syncLocalDataToCloud,
      addTransaction,
      updateTransaction,
      addAmountToTransaction,
      toggleTransactionStatus,
      deleteTransaction,
      addWallet,
      deleteWallet,
      getWalletBalance,
      addCreditCard,
      deleteCreditCard,
      payCardInvoice,
      upsertBudget,
      deleteBudget,
      importState,
      exportStateJson,
      exportTransactionsCsv,
      resetDemoData,
      clearAllTransactions,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [state, selectedMonth, isSyncing, syncError, localPendingSyncCount, user]
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
};

export function useFinance(): FinanceContextValue {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error('useFinance deve ser usado dentro de FinanceProvider');
  }
  return ctx;
}
