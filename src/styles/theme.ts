export const theme = {
  colors: {
    bg: '#0c0f16',
    surface: '#141923',
    surfaceHover: '#1b2230',
    surfaceElevated: '#1d2433',
    border: '#262f42',
    borderSubtle: '#1e2536',
    text: '#f3f5f9',
    textSecondary: '#9aa5b8',
    textMuted: '#6b768c',
    primary: '#f97316', // Laranja Fênix
    primaryHover: '#ea580c',
    primarySoft: 'rgba(249, 115, 22, 0.14)',
    accent: '#fbbf24', // Dourado Fênix
    income: '#10b981',
    incomeSoft: 'rgba(16, 185, 129, 0.14)',
    expense: '#ef4444',
    expenseSoft: 'rgba(239, 68, 68, 0.14)',
    transfer: '#3b82f6',
    transferSoft: 'rgba(59, 130, 246, 0.14)',
    warning: '#f59e0b',
    warningSoft: 'rgba(245, 158, 11, 0.14)',
  },
  radii: {
    sm: '8px',
    md: '12px',
    lg: '16px',
    xl: '20px',
    full: '9999px',
  },
  shadows: {
    card: '0 4px 20px rgba(0, 0, 0, 0.25)',
    modal: '0 20px 50px rgba(0, 0, 0, 0.55)',
  },
};

export type AppTheme = typeof theme;
