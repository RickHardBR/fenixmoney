# FenixMoney — Controle Financeiro Doméstico

Aplicação web responsiva (Desktop e Mobile) para controle de finanças pessoais e domésticas, inspirada nas melhores práticas do mercado (**Mobills**, **Organizze**, **PocketGuard** e **Monarch Money**), com sincronização em nuvem via **Supabase** e suporte a modo offline/local no navegador.

🔗 **Aplicação em produção:** https://fenixmoney.vercel.app

---

## Funcionalidades

- **Visão Geral (Dashboard):**
  - Indicadores em tempo real de **Saldo Atual**, **Receitas do Mês**, **Despesas do Mês**, **Saldo Previsto** e **Livre para Gastar** (*Safe-to-Spend*).
  - Gráficos interativos de **Receitas × Despesas** (fluxo mensal) e **Gastos por Categoria**.
  - Resumo das próximas contas a pagar e a receber com baixa rápida em 1 clique.
- **Lançamentos (Receitas, Despesas e Transferências):**
  - Cadastro ágil com categoria, carteira/conta, forma de pagamento (Pix, Débito, Crédito, Dinheiro, Boleto, Transferência), status (**Liquidado** ou **Pendente**) e pessoa/contato.
  - Geração automática de **parcelas** (ex.: `1/6` a `6/6`) e **despesas/receitas recorrentes** (contas fixas mensais).
  - Busca por descrição ou contato e filtros por tipo, status e categoria.
- **Agenda de Contas a Pagar e a Receber:**
  - Painel dedicado com totais pendentes e contagem de contas vencidas.
  - Filtros rápidos: `Todas Pendentes`, `A Pagar`, `A Receber`, `Vencidas`, `Próximos 7 dias` e `Pagas / Recebidas`.
- **Carteiras e Contas Bancárias:**
  - Gestão de múltiplas contas (Conta Corrente, Dinheiro, Poupança, Investimentos) com saldo calculado automaticamente.
- **Cartões de Crédito:**
  - Controle de limite total e disponível, dia de fechamento e vencimento, acompanhamento da fatura do mês e baixa da fatura em 1 clique.
- **Orçamentos Mensais por Categoria:**
  - Definição de limites mensais com barra de progresso e alertas visuais ao atingir **80%** e **100%** da meta.
- **Nuvem (Supabase) + Modo Local + Backup:**
  - Autenticação por e-mail e senha com isolamento total por usuário via **Row Level Security (RLS)** no PostgreSQL.
  - Migração assistida de lançamentos locais do navegador para a nuvem com 1 clique.
  - Exportação e restauração de **Backup JSON** e exportação de lançamentos em **CSV**.
- **Experiência Mobile Otimizada:**
  - Header compacto, menu lateral (drawer) para conta e backups, botão flutuante (**FAB `+`**) para lançamento rápido, modal em **Bottom Sheet** e barra inferior com suporte a `safe-area-inset-bottom`.

---

## Stack Tecnológica

- **Frontend:** React 19, TypeScript, Vite 6
- **Estilização:** Styled Components
- **Ícones e Gráficos:** Lucide React, Recharts
- **Backend / Banco de Dados / Auth:** Supabase (PostgreSQL + Auth + RLS)
- **Testes e Qualidade:** Vitest, React Testing Library, ESLint
- **Hospedagem:** Vercel

---

## Estrutura do Projeto

```text
├── public/
│   └── favicon.svg              # Ícone oficial da FenixMoney
├── src/
│   ├── components/
│   │   ├── ui/Primitives.ts     # Componentes base estilizados
│   │   ├── AppLayout.tsx        # Sidebar, header/drawer mobile, FAB e barra inferior
│   │   ├── AuthScreen.tsx       # Tela de login/cadastro Supabase e modo local
│   │   ├── Dashboard.tsx        # KPIs, gráficos e próximas contas
│   │   ├── TransactionModal.tsx # Cadastro rápido (Bottom Sheet no mobile)
│   │   ├── TransactionsView.tsx # Extrato mensal com busca e filtros
│   │   ├── BillsView.tsx        # Agenda de contas a pagar e a receber
│   │   ├── WalletsView.tsx      # Gestão de carteiras e dados locais
│   │   ├── CardsView.tsx        # Gestão de cartões de crédito e faturas
│   │   └── BudgetsView.tsx      # Metas de orçamento mensal por categoria
│   ├── context/
│   │   ├── AuthContext.tsx      # Sessão e autenticação Supabase
│   │   └── FinanceContext.tsx   # Estado global e sincronização local/nuvem
│   ├── data/
│   │   └── defaultData.ts       # Categorias padrão e estado inicial zerado
│   ├── services/
│   │   ├── storage.ts           # Repositório localStorage com migração segura
│   │   ├── supabase.ts          # Cliente Supabase
│   │   └── supabaseRepository.ts# Operações CRUD no PostgreSQL (Supabase)
│   ├── styles/                  # Tema global e GlobalStyle
│   ├── types/                   # Tipagens TypeScript do domínio financeiro
│   └── utils/                   # Formatadores de moeda, datas e IDs
├── .env.example                 # Modelo das variáveis de ambiente
├── historico.md                 # Registro cronológico das alterações
└── package.json
```

---

## Como Executar Localmente

### Pré-requisitos
- Node.js 20+ e npm

### Passo a passo

1. Clone o repositório:
   ```bash
   git clone https://github.com/RickHardBR/fenixmoney.git
   cd fenixmoney
   ```

2. Instale as dependências:
   ```bash
   npm install
   ```

3. Configure as variáveis de ambiente (opcional — se omitidas, o app funciona em modo local no navegador):
   ```bash
   cp .env.example .env.local
   ```
   Preencha o `.env.local` com as credenciais do seu projeto Supabase:
   ```env
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_sua_chave_aqui
   ```

4. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

---

## Scripts Disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor local de desenvolvimento (Vite) |
| `npm run build` | Executa checagem TypeScript (`tsc -b`) e gera build de produção |
| `npm run preview` | Pré-visualiza localmente o build de produção |
| `npm run lint` | Executa análise estática com ESLint |
| `npm test` | Executa a suíte de testes unitários e de componentes (Vitest + RTL) |

---

## Banco de Dados (Supabase)

O projeto utiliza 5 tabelas no schema `public` com chaves compostas por usuário (`user_id, id`) e **Row Level Security (RLS)** habilitado em todas elas (`(select auth.uid()) = user_id`):

- `wallets` — Carteiras e contas bancárias
- `categories` — Categorias de receitas e despesas
- `credit_cards` — Cartões de crédito vinculados às carteiras
- `transactions` — Receitas, despesas, transferências, parcelas e recorrências
- `budgets` — Orçamentos mensais por categoria

---

## Deploy na Vercel

O repositório está integrado à **Vercel** com deploy automático a cada push na branch `main`.
Para replicar em outra conta Vercel, importe o repositório como projeto **Vite** e configure em **Settings → Environment Variables**:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`
