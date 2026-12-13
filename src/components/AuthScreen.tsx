import React, { useState } from 'react';
import styled from 'styled-components';
import { Cloud, Flame, HardDrive, Lock, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button, Card, FormField, Input, Label } from './ui/Primitives';

const Container = styled.div`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: radial-gradient(circle at top, rgba(249, 115, 22, 0.14), transparent 50%),
    ${({ theme }) => theme.colors.bg};
`;

const AuthCard = styled(Card)`
  width: 100%;
  max-width: 430px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 18px;
`;

const BrandBox = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  text-align: center;
`;

const LogoBadge = styled.div`
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: linear-gradient(135deg, #f97316, #fbbf24);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0c0f16;
  box-shadow: 0 8px 24px rgba(249, 115, 22, 0.35);
`;

const Title = styled.h1`
  font-size: 22px;
  font-weight: 800;

  span {
    color: ${({ theme }) => theme.colors.primary};
  }
`;

const Subtitle = styled.p`
  font-size: 13px;
  color: ${({ theme }) => theme.colors.textSecondary};
`;

const ModeTabs = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

const TabButton = styled.button<{ $active: boolean }>`
  padding: 9px;
  border-radius: ${({ theme }) => theme.radii.md};
  font-weight: 600;
  font-size: 13px;
  border: 1px solid
    ${({ $active, theme }) => ($active ? theme.colors.primary : theme.colors.border)};
  background: ${({ $active, theme }) =>
    $active ? theme.colors.primarySoft : theme.colors.bg};
  color: ${({ $active, theme }) =>
    $active ? theme.colors.primary : theme.colors.textSecondary};
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Feedback = styled.div<{ $tone: 'error' | 'success' }>`
  padding: 10px 12px;
  border-radius: ${({ theme }) => theme.radii.sm};
  font-size: 12px;
  background: ${({ $tone, theme }) =>
    $tone === 'error' ? theme.colors.expenseSoft : theme.colors.incomeSoft};
  color: ${({ $tone, theme }) =>
    $tone === 'error' ? theme.colors.expense : theme.colors.income};
`;

const Divider = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 11px;
  color: ${({ theme }) => theme.colors.textMuted};

  &::before,
  &::after {
    content: '';
    flex: 1;
    height: 1px;
    background: ${({ theme }) => theme.colors.border};
  }
`;

export const AuthScreen: React.FC = () => {
  const { signIn, signUp, enterLocalMode } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    setInfo(null);
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const err = await signIn(email.trim(), password);
        if (err) setError(err);
      } else {
        const res = await signUp(email.trim(), password);
        if (res.error) {
          setError(res.error);
        } else if (res.needsConfirmation) {
          setInfo(
            'Conta criada! Verifique seu e-mail para confirmar o cadastro e depois faça login.'
          );
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container>
      <AuthCard>
        <BrandBox>
          <LogoBadge>
            <Flame size={26} />
          </LogoBadge>
          <Title>
            Fenix<span>Money</span>
          </Title>
          <Subtitle>
            Entre com sua conta Supabase para sincronizar suas finanças na nuvem. Seus lançamentos locais podem ser importados logo após entrar.
          </Subtitle>
        </BrandBox>

        <ModeTabs>
          <TabButton
            type="button"
            $active={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError(null);
              setInfo(null);
            }}
          >
            Entrar
          </TabButton>
          <TabButton
            type="button"
            $active={mode === 'signup'}
            onClick={() => {
              setMode('signup');
              setError(null);
              setInfo(null);
            }}
          >
            Criar Conta
          </TabButton>
        </ModeTabs>

        {error && <Feedback $tone="error">{error}</Feedback>}
        {info && <Feedback $tone="success">{info}</Feedback>}

        <Form onSubmit={handleSubmit}>
          <FormField>
            <Label htmlFor="auth-email">
              <Mail size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              E-mail
            </Label>
            <Input
              id="auth-email"
              type="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </FormField>

          <FormField>
            <Label htmlFor="auth-password">
              <Lock size={12} style={{ marginRight: 4, verticalAlign: 'middle' }} />
              Senha (mínimo 6 caracteres)
            </Label>
            <Input
              id="auth-password"
              type="password"
              minLength={6}
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </FormField>

          <Button type="submit" disabled={submitting}>
            <Cloud size={16} />
            {submitting
              ? 'Conectando...'
              : mode === 'login'
                ? 'Entrar na FenixMoney'
                : 'Criar Conta no Supabase'}
          </Button>
        </Form>

        <Divider>ou</Divider>

        <Button type="button" $variant="secondary" onClick={enterLocalMode}>
          <HardDrive size={15} /> Continuar no Modo Local (Navegador)
        </Button>
      </AuthCard>
    </Container>
  );
};
