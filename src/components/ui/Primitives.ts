import styled, { css } from 'styled-components';

export const Card = styled.div`
  background: ${({ theme }) => theme.colors.surface};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.lg};
  padding: 20px;
  box-shadow: ${({ theme }) => theme.shadows.card};

  @media (max-width: 600px) {
    padding: 14px;
    border-radius: ${({ theme }) => theme.radii.md};
  }
`;

export const SectionHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
`;

export const SectionTitle = styled.h2`
  font-size: 16px;
  font-weight: 700;
  color: ${({ theme }) => theme.colors.text};
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const Button = styled.button<{
  $variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success';
  $size?: 'sm' | 'md';
}>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-weight: 600;
  transition: all 0.15s ease;
  white-space: nowrap;

  ${({ $size = 'md' }) =>
    $size === 'sm'
      ? css`
          padding: 6px 12px;
          font-size: 12px;
        `
      : css`
          padding: 10px 16px;
          font-size: 13px;
        `}

  ${({ $variant = 'primary', theme }) => {
    switch ($variant) {
      case 'primary':
        return css`
          background: linear-gradient(135deg, ${theme.colors.primary}, #ea580c);
          color: #ffffff;
          &:hover {
            filter: brightness(1.08);
          }
        `;
      case 'secondary':
        return css`
          background: ${theme.colors.surfaceElevated};
          border: 1px solid ${theme.colors.border};
          color: ${theme.colors.text};
          &:hover {
            background: ${theme.colors.surfaceHover};
          }
        `;
      case 'danger':
        return css`
          background: ${theme.colors.expenseSoft};
          color: ${theme.colors.expense};
          border: 1px solid rgba(239, 68, 68, 0.25);
          &:hover {
            background: rgba(239, 68, 68, 0.22);
          }
        `;
      case 'success':
        return css`
          background: ${theme.colors.incomeSoft};
          color: ${theme.colors.income};
          border: 1px solid rgba(16, 185, 129, 0.25);
          &:hover {
            background: rgba(16, 185, 129, 0.22);
          }
        `;
      case 'ghost':
      default:
        return css`
          background: transparent;
          color: ${theme.colors.textSecondary};
          &:hover {
            background: ${theme.colors.surfaceHover};
            color: ${theme.colors.text};
          }
        `;
    }
  }}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

export const Input = styled.input`
  width: 100%;
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  padding: 10px 12px;
  color: ${({ theme }) => theme.colors.text};
  outline: none;
  transition: border-color 0.15s ease;

  @media (max-width: 600px) {
    font-size: 16px;
    min-height: 44px;
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }

  &::placeholder {
    color: ${({ theme }) => theme.colors.textMuted};
  }
`;

export const Select = styled.select`
  width: 100%;
  background: ${({ theme }) => theme.colors.bg};
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: ${({ theme }) => theme.radii.sm};
  padding: 10px 12px;
  color: ${({ theme }) => theme.colors.text};
  outline: none;
  transition: border-color 0.15s ease;

  @media (max-width: 600px) {
    font-size: 16px;
    min-height: 44px;
  }

  &:focus {
    border-color: ${({ theme }) => theme.colors.primary};
  }
`;

export const Label = styled.label`
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: ${({ theme }) => theme.colors.textSecondary};
  margin-bottom: 6px;
`;

export const FormField = styled.div`
  display: flex;
  flex-direction: column;
`;

export const FormGrid = styled.div<{ $columns?: number }>`
  display: grid;
  grid-template-columns: repeat(${({ $columns = 2 }) => $columns}, minmax(0, 1fr));
  gap: 12px;

  @media (max-width: 600px) {
    grid-template-columns: 1fr;
  }
`;

export const Badge = styled.span<{
  $tone?: 'income' | 'expense' | 'warning' | 'transfer' | 'neutral';
}>`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: ${({ theme }) => theme.radii.full};
  font-size: 11px;
  font-weight: 600;

  ${({ $tone = 'neutral', theme }) => {
    switch ($tone) {
      case 'income':
        return css`
          background: ${theme.colors.incomeSoft};
          color: ${theme.colors.income};
        `;
      case 'expense':
        return css`
          background: ${theme.colors.expenseSoft};
          color: ${theme.colors.expense};
        `;
      case 'warning':
        return css`
          background: ${theme.colors.warningSoft};
          color: ${theme.colors.warning};
        `;
      case 'transfer':
        return css`
          background: ${theme.colors.transferSoft};
          color: ${theme.colors.transfer};
        `;
      default:
        return css`
          background: ${theme.colors.surfaceElevated};
          color: ${theme.colors.textSecondary};
        `;
    }
  }}
`;

export const EmptyState = styled.div`
  text-align: center;
  padding: 36px 16px;
  color: ${({ theme }) => theme.colors.textSecondary};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
`;
