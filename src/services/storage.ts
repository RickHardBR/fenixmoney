import { FinanceState } from '../types/finance';
import { createInitialFinanceState } from '../data/defaultData';

const STORAGE_KEY = 'fenixmoney:finance-state:v2';
const LEGACY_STORAGE_KEY = 'fenixmoney:finance-state:v1';

const DEMO_BUDGET_IDS = new Set(['bud_1', 'bud_2', 'bud_3', 'bud_4']);
const DEMO_WALLET_BALANCES: Record<string, number> = {
  wal_principal: 2450,
  wal_carteira: 320,
};

function migrateLegacyV1State(legacy: FinanceState): FinanceState {
  const usedWalletIds = new Set<string>();
  legacy.transactions.forEach((tx) => {
    usedWalletIds.add(tx.walletId);
    if (tx.destinationWalletId) {
      usedWalletIds.add(tx.destinationWalletId);
    }
  });

  const wallets = legacy.wallets
    .filter((w) => w.id !== 'wal_reserva' || usedWalletIds.has(w.id))
    .map((w) => {
      if (DEMO_WALLET_BALANCES[w.id] !== undefined && w.initialBalance === DEMO_WALLET_BALANCES[w.id]) {
        return { ...w, initialBalance: 0 };
      }
      return w;
    });

  const budgets = (legacy.budgets ?? []).filter((b) => !DEMO_BUDGET_IDS.has(b.id));

  return {
    ...legacy,
    wallets: wallets.length > 0 ? wallets : createInitialFinanceState().wallets,
    budgets,
    transactions: legacy.transactions ?? [],
    creditCards: legacy.creditCards ?? [],
    categories:
      legacy.categories && legacy.categories.length > 0
        ? legacy.categories
        : createInitialFinanceState().categories,
  };
}

export interface FinanceStorageRepository {
  load(): FinanceState;
  save(state: FinanceState): void;
  clear(): void;
  exportJson(state: FinanceState): string;
  parseJson(raw: string): FinanceState;
}

export const localFinanceRepository: FinanceStorageRepository = {
  load(): FinanceState {
    try {
      const rawV2 = window.localStorage.getItem(STORAGE_KEY);
      if (rawV2) {
        const parsed = JSON.parse(rawV2) as FinanceState;
        if (parsed && Array.isArray(parsed.wallets) && Array.isArray(parsed.transactions)) {
          return parsed;
        }
      }

      const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (rawV1) {
        const parsedLegacy = JSON.parse(rawV1) as FinanceState;
        if (
          parsedLegacy &&
          Array.isArray(parsedLegacy.wallets) &&
          Array.isArray(parsedLegacy.transactions)
        ) {
          const migrated = migrateLegacyV1State(parsedLegacy);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
          return migrated;
        }
      }

      const initial = createInitialFinanceState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    } catch {
      return createInitialFinanceState();
    }
  },

  save(state: FinanceState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignora erro de quota do navegador em ambientes restritos
    }
  },

  clear(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignora erro de acesso ao storage
    }
  },

  exportJson(state: FinanceState): string {
    return JSON.stringify(state, null, 2);
  },

  parseJson(raw: string): FinanceState {
    const parsed = JSON.parse(raw) as FinanceState;
    if (
      !parsed ||
      !Array.isArray(parsed.wallets) ||
      !Array.isArray(parsed.categories) ||
      !Array.isArray(parsed.transactions) ||
      !Array.isArray(parsed.creditCards) ||
      !Array.isArray(parsed.budgets)
    ) {
      throw new Error('Arquivo de backup inválido para a FenixMoney.');
    }
    return parsed;
  },
};
