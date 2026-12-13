import {
  Budget,
  Category,
  CreditCard,
  FinanceState,
  Transaction,
  Wallet,
} from '../types/finance';
import { createInitialFinanceState } from '../data/defaultData';
import { supabase } from './supabase';

function mapWalletFromDb(row: Record<string, unknown>): Wallet {
  return {
    id: String(row.id),
    name: String(row.name),
    type: row.type as Wallet['type'],
    initialBalance: Number(row.initial_balance ?? 0),
    color: String(row.color ?? '#f97316'),
  };
}

function mapCategoryFromDb(row: Record<string, unknown>): Category {
  return {
    id: String(row.id),
    name: String(row.name),
    type: row.type as Category['type'],
    color: String(row.color ?? '#64748b'),
    icon: String(row.icon ?? 'tag'),
  };
}

function mapCardFromDb(row: Record<string, unknown>): CreditCard {
  return {
    id: String(row.id),
    name: String(row.name),
    limit: Number(row.card_limit ?? 0),
    closingDay: Number(row.closing_day ?? 5),
    dueDay: Number(row.due_day ?? 12),
    color: String(row.color ?? '#8b5cf6'),
    walletId: String(row.wallet_id),
  };
}

function mapTransactionFromDb(row: Record<string, unknown>): Transaction {
  return {
    id: String(row.id),
    description: String(row.description),
    amount: Number(row.amount ?? 0),
    type: row.type as Transaction['type'],
    status: row.status as Transaction['status'],
    date: String(row.date).slice(0, 10),
    categoryId: String(row.category_id),
    walletId: String(row.wallet_id),
    destinationWalletId: row.destination_wallet_id ? String(row.destination_wallet_id) : undefined,
    creditCardId: row.credit_card_id ? String(row.credit_card_id) : undefined,
    paymentMethod: row.payment_method as Transaction['paymentMethod'],
    person: row.person ? String(row.person) : undefined,
    notes: row.notes ? String(row.notes) : undefined,
    isRecurring: Boolean(row.is_recurring),
    installmentGroupId: row.installment_group_id ? String(row.installment_group_id) : undefined,
    installmentNumber: row.installment_number ? Number(row.installment_number) : undefined,
    installmentTotal: row.installment_total ? Number(row.installment_total) : undefined,
    createdAt: String(row.created_at ?? '').slice(0, 10),
  };
}

function mapBudgetFromDb(row: Record<string, unknown>): Budget {
  return {
    id: String(row.id),
    categoryId: String(row.category_id),
    month: String(row.month),
    limit: Number(row.budget_limit ?? 0),
  };
}

export const supabaseFinanceRepository = {
  async loadUserState(userId: string): Promise<FinanceState> {
    if (!supabase) throw new Error('Supabase não configurado.');

    const [walletsRes, categoriesRes, cardsRes, txRes, budgetsRes] = await Promise.all([
      supabase.from('wallets').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
      supabase.from('categories').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
      supabase.from('credit_cards').select('*').eq('user_id', userId).order('created_at', { ascending: true }),
      supabase.from('transactions').select('*').eq('user_id', userId).order('date', { ascending: false }),
      supabase.from('budgets').select('*').eq('user_id', userId),
    ]);

    if (walletsRes.error) throw walletsRes.error;
    if (categoriesRes.error) throw categoriesRes.error;
    if (cardsRes.error) throw cardsRes.error;
    if (txRes.error) throw txRes.error;
    if (budgetsRes.error) throw budgetsRes.error;

    const defaults = createInitialFinanceState();
    const wallets = (walletsRes.data ?? []).map(mapWalletFromDb);
    const categories = (categoriesRes.data ?? []).map(mapCategoryFromDb);

    // Se o usuário acabou de criar conta no Supabase, inicializa carteiras e categorias padrão (zeradas)
    if (wallets.length === 0 && categories.length === 0) {
      await this.syncFullState(userId, defaults);
      return defaults;
    }

    return {
      wallets: wallets.length > 0 ? wallets : defaults.wallets,
      categories: categories.length > 0 ? categories : defaults.categories,
      creditCards: (cardsRes.data ?? []).map(mapCardFromDb),
      transactions: (txRes.data ?? []).map(mapTransactionFromDb),
      budgets: (budgetsRes.data ?? []).map(mapBudgetFromDb),
    };
  },

  async syncFullState(userId: string, state: FinanceState): Promise<void> {
    if (!supabase) throw new Error('Supabase não configurado.');

    if (state.wallets.length > 0) {
      const { error } = await supabase.from('wallets').upsert(
        state.wallets.map((w) => ({
          user_id: userId,
          id: w.id,
          name: w.name,
          type: w.type,
          initial_balance: w.initialBalance,
          color: w.color,
        })),
        { onConflict: 'user_id,id' }
      );
      if (error) throw error;
    }

    if (state.categories.length > 0) {
      const { error } = await supabase.from('categories').upsert(
        state.categories.map((c) => ({
          user_id: userId,
          id: c.id,
          name: c.name,
          type: c.type,
          color: c.color,
          icon: c.icon,
        })),
        { onConflict: 'user_id,id' }
      );
      if (error) throw error;
    }

    if (state.creditCards.length > 0) {
      const { error } = await supabase.from('credit_cards').upsert(
        state.creditCards.map((c) => ({
          user_id: userId,
          id: c.id,
          name: c.name,
          card_limit: c.limit,
          closing_day: c.closingDay,
          due_day: c.dueDay,
          color: c.color,
          wallet_id: c.walletId,
        })),
        { onConflict: 'user_id,id' }
      );
      if (error) throw error;
    }

    if (state.transactions.length > 0) {
      const { error } = await supabase.from('transactions').upsert(
        state.transactions.map((tx) => ({
          user_id: userId,
          id: tx.id,
          description: tx.description,
          amount: tx.amount,
          type: tx.type,
          status: tx.status,
          date: tx.date,
          category_id: tx.categoryId,
          wallet_id: tx.walletId,
          destination_wallet_id: tx.destinationWalletId ?? null,
          credit_card_id: tx.creditCardId ?? null,
          payment_method: tx.paymentMethod,
          person: tx.person ?? null,
          notes: tx.notes ?? null,
          is_recurring: Boolean(tx.isRecurring),
          installment_group_id: tx.installmentGroupId ?? null,
          installment_number: tx.installmentNumber ?? null,
          installment_total: tx.installmentTotal ?? null,
        })),
        { onConflict: 'user_id,id' }
      );
      if (error) throw error;
    }

    if (state.budgets.length > 0) {
      const { error } = await supabase.from('budgets').upsert(
        state.budgets.map((b) => ({
          user_id: userId,
          id: b.id,
          category_id: b.categoryId,
          month: b.month,
          budget_limit: b.limit,
        })),
        { onConflict: 'user_id,id' }
      );
      if (error) throw error;
    }
  },

  async upsertTransactions(userId: string, transactions: Transaction[]): Promise<void> {
    if (!supabase || transactions.length === 0) return;
    const { error } = await supabase.from('transactions').upsert(
      transactions.map((tx) => ({
        user_id: userId,
        id: tx.id,
        description: tx.description,
        amount: tx.amount,
        type: tx.type,
        status: tx.status,
        date: tx.date,
        category_id: tx.categoryId,
        wallet_id: tx.walletId,
        destination_wallet_id: tx.destinationWalletId ?? null,
        credit_card_id: tx.creditCardId ?? null,
        payment_method: tx.paymentMethod,
        person: tx.person ?? null,
        notes: tx.notes ?? null,
        is_recurring: Boolean(tx.isRecurring),
        installment_group_id: tx.installmentGroupId ?? null,
        installment_number: tx.installmentNumber ?? null,
        installment_total: tx.installmentTotal ?? null,
      })),
      { onConflict: 'user_id,id' }
    );
    if (error) throw error;
  },

  async deleteTransaction(userId: string, id: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('user_id', userId)
      .eq('id', id);
    if (error) throw error;
  },

  async upsertWallet(userId: string, wallet: Wallet): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('wallets').upsert(
      {
        user_id: userId,
        id: wallet.id,
        name: wallet.name,
        type: wallet.type,
        initial_balance: wallet.initialBalance,
        color: wallet.color,
      },
      { onConflict: 'user_id,id' }
    );
    if (error) throw error;
  },

  async deleteWallet(userId: string, id: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from('wallets')
      .delete()
      .eq('user_id', userId)
      .eq('id', id);
    if (error) throw error;
  },

  async upsertCreditCard(userId: string, card: CreditCard): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('credit_cards').upsert(
      {
        user_id: userId,
        id: card.id,
        name: card.name,
        card_limit: card.limit,
        closing_day: card.closingDay,
        due_day: card.dueDay,
        color: card.color,
        wallet_id: card.walletId,
      },
      { onConflict: 'user_id,id' }
    );
    if (error) throw error;
  },

  async deleteCreditCard(userId: string, id: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from('credit_cards')
      .delete()
      .eq('user_id', userId)
      .eq('id', id);
    if (error) throw error;
  },

  async upsertBudget(userId: string, budget: Budget): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase.from('budgets').upsert(
      {
        user_id: userId,
        id: budget.id,
        category_id: budget.categoryId,
        month: budget.month,
        budget_limit: budget.limit,
      },
      { onConflict: 'user_id,id' }
    );
    if (error) throw error;
  },

  async deleteBudget(userId: string, id: string): Promise<void> {
    if (!supabase) return;
    const { error } = await supabase
      .from('budgets')
      .delete()
      .eq('user_id', userId)
      .eq('id', id);
    if (error) throw error;
  },

  async clearTransactionsAndBudgets(userId: string): Promise<void> {
    if (!supabase) return;
    const [txRes, budRes] = await Promise.all([
      supabase.from('transactions').delete().eq('user_id', userId),
      supabase.from('budgets').delete().eq('user_id', userId),
    ]);
    if (txRes.error) throw txRes.error;
    if (budRes.error) throw budRes.error;
  },
};
