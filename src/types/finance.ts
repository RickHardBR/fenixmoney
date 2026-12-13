export type TransactionType = 'income' | 'expense' | 'transfer';

export type TransactionStatus = 'paid' | 'pending';

export type PaymentMethod = 'pix' | 'debit' | 'credit' | 'cash' | 'boleto' | 'transfer';

export type WalletType = 'checking' | 'cash' | 'savings' | 'investment';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  initialBalance: number;
  color: string;
}

export interface CreditCard {
  id: string;
  name: string;
  limit: number;
  closingDay: number;
  dueDay: number;
  color: string;
  walletId: string;
}

export interface Category {
  id: string;
  name: string;
  type: 'income' | 'expense';
  color: string;
  icon: string;
}

export interface Transaction {
  id: string;
  description: string;
  amount: number;
  type: TransactionType;
  status: TransactionStatus;
  date: string; // YYYY-MM-DD
  categoryId: string;
  walletId: string;
  destinationWalletId?: string;
  creditCardId?: string;
  paymentMethod: PaymentMethod;
  person?: string;
  notes?: string;
  isRecurring?: boolean;
  installmentGroupId?: string;
  installmentNumber?: number;
  installmentTotal?: number;
  createdAt: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  month: string; // YYYY-MM
  limit: number;
}

export interface FinanceState {
  wallets: Wallet[];
  creditCards: CreditCard[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
}

export type ActiveTab =
  | 'dashboard'
  | 'transactions'
  | 'bills'
  | 'wallets'
  | 'cards'
  | 'budgets';
