# Histórico de Alterações — FenixMoney

## 13/12/2026 — Criação do MVP da FenixMoney (Armazenamento Local)

### Resumo do que foi alterado
- Inicialização do projeto **FenixMoney** em React + Vite + TypeScript com estilização via **Styled Components**, ícones Lucide React e gráficos Recharts.
- Implementação da camada de persistência local em `localStorage` (`src/services/storage.ts`) desacoplada para futura migração para backend, com suporte a exportação/importação de backup JSON e exportação CSV.
- Implementação do estado global financeiro (`src/context/FinanceContext.tsx`) com suporte a múltiplas carteiras, cartões de crédito, categorias, lançamentos (receitas, despesas, transferências, parcelamentos automáticos e recorrências mensais) e orçamentos por categoria.
- Criação das telas e componentes principais:
  - **Visão Geral (Dashboard):** KPIs de Saldo Atual, Receitas, Despesas, Saldo Previsto e indicador **Livre para Gastar**, gráficos de fluxo mensal e gastos por categoria, e lista de próximas contas.
  - **Lançamentos e Modal de Cadastro Rápido:** busca, filtros por tipo/status/categoria, baixa rápida, parcelamento e recorrência.
  - **Contas a Pagar e a Receber:** resumo de valores pendentes e vencidos, filtros rápidos (Todas Pendentes, A Pagar, A Receber, Vencidas, Próximos 7 dias e Liquidadas) e confirmação em 1 clique.
  - **Carteiras:** criação/remoção de contas com saldo calculado automaticamente e utilitários para restaurar dados de exemplo ou zerar lançamentos.
  - **Cartões de Crédito:** acompanhamento de fatura do mês, limite disponível, barra de uso e pagamento de fatura.
  - **Orçamentos Mensais:** metas por categoria com barra de progresso e alertas visuais em 80% e 100%.
- Criação de testes automatizados com **Vitest + React Testing Library** para todos os componentes principais.

### Principais arquivos criados/impactados
- `package.json`, `vite.config.ts`, `tsconfig.json`, `eslint.config.js`, `index.html`
- `src/types/finance.ts`, `src/utils/format.ts`, `src/data/defaultData.ts`
- `src/styles/theme.ts`, `src/styles/GlobalStyle.ts`, `src/styles/styled.d.ts`
- `src/services/storage.ts`, `src/context/FinanceContext.tsx`
- `src/components/ui/Primitives.ts`
- `src/components/AppLayout.tsx` + `src/components/AppLayout.test.tsx`
- `src/components/Dashboard.tsx` + `src/components/Dashboard.test.tsx`
- `src/components/TransactionModal.tsx` + `src/components/TransactionModal.test.tsx`
- `src/components/TransactionsView.tsx` + `src/components/TransactionsView.test.tsx`
- `src/components/BillsView.tsx` + `src/components/BillsView.test.tsx`
- `src/components/WalletsView.tsx` + `src/components/WalletsView.test.tsx`
- `src/components/CardsView.tsx` + `src/components/CardsView.test.tsx`
- `src/components/BudgetsView.tsx` + `src/components/BudgetsView.test.tsx`
- `src/App.tsx`, `src/main.tsx`

### Status dos testes e build
- **ESLint (`npm run lint`):** Passou (0 erros, 1 aviso de fast-refresh em `FinanceContext.tsx`).
- **Testes (`npm test`):** 8/8 arquivos de teste passaram (8 testes no total).
- **Build (`npm run build`):** Validado com sucesso (`tsc -b && vite build`).

---

## 13/12/2026 — Ajuste de Estado Inicial Zerado e Remoção de Reserva

### Resumo do que foi alterado
- Removida a carteira inicial `Reserva de Emergência` e zerados os saldos iniciais das carteiras padrão (`Conta Corrente` e `Carteira (Dinheiro)`).
- Zerados `budgets`, `transactions` e `creditCards` no estado inicial (`src/data/defaultData.ts`) para iniciar a FenixMoney limpa e sem valores fictícios.
- Atualizada a chave de persistência local (`fenixmoney:finance-state:v2`) em `src/services/storage.ts`, removendo automaticamente o cache antigo (`v1`) para garantir que o orçamento e saldos comecem zerados no navegador.
- Ajustado o texto do botão de reset em `src/components/WalletsView.tsx` para refletir o reset zerado.
- Atualizados os testes de `TransactionsView`, `BillsView`, `CardsView` e `WalletsView` para refletir o estado inicial zerado e sem reserva.

### Principais arquivos impactados
- `src/data/defaultData.ts`
- `src/services/storage.ts`
- `src/components/WalletsView.tsx`
- `src/components/WalletsView.test.tsx`
- `src/components/TransactionsView.test.tsx`
- `src/components/BillsView.test.tsx`
- `src/components/CardsView.test.tsx`

### Status dos testes e build
- **ESLint (`npm run lint`):** Aprovado (0 erros).
- **Testes (`npm test`):** 8/8 arquivos de teste aprovados.
- **Build (`npm run build`):** Aprovado (`tsc -b && vite build`).

---

## 13/12/2026 — Migração Segura de Dados Locais (Preservação de Lançamentos Oficiais)

### Resumo do que foi alterado
- Substituída a remoção do cache `fenixmoney:finance-state:v1` por uma **migração segura automática** (`v1` → `v2`) em `src/services/storage.ts`.
- A migração preserva integralmente todos os lançamentos (`transactions`) e cartões (`creditCards`) cadastrados pelo usuário, remove a carteira `Reserva de Emergência` (caso não tenha lançamentos vinculados), zera os saldos iniciais de exemplo e limpa apenas os orçamentos de demonstração (`bud_1`..`bud_4`), mantendo `v1` intacta como cópia de segurança.
- Adicionado teste unitário dedicado em `src/services/storage.test.ts` validando a preservação dos lançamentos na migração.

### Principais arquivos impactados
- `src/services/storage.ts`
- `src/services/storage.test.ts`

### Status dos testes e build
- **ESLint (`npm run lint`):** Aprovado (0 erros).
- **Testes (`npm test`):** 9/9 arquivos de teste aprovados.
- **Build (`npm run build`):** Aprovado (`tsc -b && vite build`).

---

## 13/12/2026 — Integração Completa com Supabase (Banco Postgres, RLS, Auth e Migração Local)

### Resumo do que foi alterado
- Criado o projeto **`fenixmoney`** (`vsnswosiyxlpbolmbrxa`) no Supabase na região `sa-east-1` (São Paulo).
- Aplicada a migration `initial_fenixmoney_schema` com as tabelas `wallets`, `categories`, `credit_cards`, `transactions` e `budgets`, chaves compostas por usuário (`user_id, id`), índices de performance e **Row Level Security (RLS)** completo para `authenticated` usando `(select auth.uid()) = user_id` (validado pelo Security Advisor com 0 alertas).
- Instalado `@supabase/supabase-js@2.49.4` e configurados `.env.local` (ignorado pelo git) e `.env.example` com a URL do projeto e a chave publishable (`VITE_SUPABASE_PUBLISHABLE_KEY`).
- Criados `src/services/supabase.ts`, `src/services/supabaseRepository.ts`, `src/context/AuthContext.tsx` e `src/components/AuthScreen.tsx` (login/cadastro por e-mail e senha + opção de modo local).
- Conectado `src/context/FinanceContext.tsx` ao Supabase para leitura e persistência em nuvem quando autenticado, com detecção automática de lançamentos locais pendentes de envio e botão **"Enviar para o Supabase"** em `src/components/AppLayout.tsx` para migrar seus lançamentos oficiais sem perda de dados.
- Adicionado teste de `AuthScreen` (`src/components/AuthScreen.test.tsx`).

### Principais arquivos impactados
- `.env.local`, `.env.example`, `package.json`, `package-lock.json`
- `src/services/supabase.ts`, `src/services/supabaseRepository.ts`
- `src/context/AuthContext.tsx`, `src/context/FinanceContext.tsx`
- `src/components/AuthScreen.tsx`, `src/components/AuthScreen.test.tsx`
- `src/components/AppLayout.tsx`, `src/App.tsx`

### Status dos testes e build
- **ESLint (`npm run lint`):** Aprovado (0 erros).
- **Testes (`npm test`):** 10/10 arquivos de teste aprovados.
- **Build (`npm run build`):** Aprovado (`tsc -b && vite build`).

---

## 13/12/2026 — Preparação para Publicação no GitHub e Vercel

### Resumo do que foi alterado
- Reforçado o `.gitignore` para garantir que arquivos de ambiente (`.env`, `.env.*`, `*.local`) nunca sejam versionados, mantendo apenas `.env.example`.
- Inicializado o repositório Git local na branch `main` com o commit inicial da **FenixMoney** (pronto para push no GitHub e deploy na Vercel).

### Principais arquivos impactados
- `.gitignore`
- `historico.md`

### Status dos testes e build
- **ESLint (`npm run lint`):** Aprovado (0 erros).
- **Testes (`npm test`):** 10/10 arquivos de teste aprovados.
- **Build (`npm run build`):** Aprovado (`tsc -b && vite build`).

---

## 13/12/2026 — Reformulação Completa da Experiência Mobile

### Resumo do que foi alterado
- **Header e Navegação Mobile (`src/components/AppLayout.tsx`):**
  - Adicionado cabeçalho mobile dedicado com logo **FenixMoney**, indicador de conexão Supabase e botão de menu que abre o **Drawer de Conta e Backup** (acesso a Login/Logout Supabase, Backup JSON, Exportar CSV e Restaurar Backup no celular).
  - Adicionado **botão flutuante (FAB `+`)** no canto inferior direito para lançamento rápido no mobile e seletor de mês em largura total.
  - Barra de navegação inferior (`MobileNav`) ajustada com `safe-area-inset-bottom`, área de toque confortável e destaque ativo.
- **Dashboard Mobile (`src/components/Dashboard.tsx`):**
  - Grid 2×2 compacto para KPIs no mobile com **Saldo Atual** e **Livre para Gastar** em destaque largura total; linhas de próximas contas reorganizadas em layout empilhado limpo.
- **Modal em Bottom Sheet e Inputs Mobile (`src/components/TransactionModal.tsx`, `src/components/ui/Primitives.ts`):**
  - Modal de novo lançamento transformado em **Bottom Sheet** no mobile com botões de rodapé em 2 colunas e inputs com `font-size: 16px` / `min-height: 44px` para evitar zoom automático no iOS Safari.
- **Extrato e Contas a Pagar/Receber (`src/components/TransactionsView.tsx`, `src/components/BillsView.tsx`):**
  - Cartões de lançamento e vencimento reorganizados no mobile com valor à esquerda e ações alinhadas à direita; pílulas de filtro com scroll horizontal suave.
- **Viewport e GlobalStyle (`index.html`, `src/styles/GlobalStyle.ts`):**
  - Adicionado `viewport-fit=cover`, `overflow-x: hidden` e `-webkit-tap-highlight-color: transparent`.

### Principais arquivos impactados
- `index.html`, `src/styles/GlobalStyle.ts`, `src/components/ui/Primitives.ts`
- `src/components/AppLayout.tsx`, `src/components/AppLayout.test.tsx`
- `src/components/Dashboard.tsx`, `src/components/TransactionModal.tsx`
- `src/components/TransactionsView.tsx`, `src/components/BillsView.tsx`

### Status dos testes e build
- **ESLint (`npm run lint`):** Aprovado (0 erros).
- **Testes (`npm test`):** 10/10 arquivos de teste aprovados.
- **Build (`npm run build`):** Aprovado (`tsc -b && vite build`).

---

## 13/12/2026 — Adição do README.md Completo e Correção do Favicon

### Resumo do que foi alterado
- Criado o favicon oficial em SVG (`public/favicon.svg`) com a identidade visual da **FenixMoney** (gradiente laranja/dourado com ícone de chama) e adicionadas as tags `<link rel="icon">`, `<link rel="shortcut icon">` e `<link rel="apple-touch-icon">` no `index.html`, eliminando o erro 404 de favicon.
- Criado o `README.md` completo na raiz do repositório documentando funcionalidades, stack, estrutura de pastas, configuração local/Supabase, scripts e deploy na Vercel.

### Principais arquivos impactados
- `public/favicon.svg`
- `index.html`
- `README.md`

### Status dos testes e build
- **ESLint (`npm run lint`):** Aprovado (0 erros).
- **Testes (`npm test`):** 10/10 arquivos de teste aprovados.
- **Build (`npm run build`):** Aprovado (`tsc -b && vite build`).

---

## 13/12/2026 — Suporte Completo a PWA (App Instalável no Celular)

### Resumo do que foi alterado
- Gerados os ícones PNG oficiais da FenixMoney (`public/icon-192.png`, `public/icon-512.png` e `public/apple-touch-icon.png`).
- Criado `public/manifest.webmanifest` em modo `standalone` (tela cheia sem barra do navegador) e `public/sw.js` (Service Worker com cache seguro do shell sem interceptar chamadas ao Supabase).
- Adicionadas meta tags PWA e vínculo do manifest no `index.html`, além do registro do Service Worker em produção no `src/main.tsx`.
- Criado o hook `src/hooks/usePwaInstall.ts` e adicionado o botão **"Instalar App"** no cabeçalho mobile e no menu lateral (`src/components/AppLayout.tsx`), com instrução específica para iPhone/Safari.

### Principais arquivos impactados
- `public/icon-192.png`, `public/icon-512.png`, `public/apple-touch-icon.png`
- `public/manifest.webmanifest`, `public/sw.js`
- `index.html`, `src/main.tsx`
- `src/hooks/usePwaInstall.ts`, `src/components/AppLayout.tsx`

### Status dos testes e build
- **ESLint (`npm run lint`):** Aprovado (0 erros).
- **Testes (`npm test`):** 10/10 arquivos de teste aprovados.
- **Build (`npm run build`):** Aprovado (`tsc -b && vite build`).

---

## 18/12/2026 — Fatura Inteligente por Fechamento, Edição/+Acrescentar e Busca com Totalizador

### Resumo do que foi alterado
- **Fatura Inteligente por Dia de Fechamento (`src/utils/invoice.ts` + `src/utils/invoice.test.ts`):**
  - Compras no cartão até o `closingDay` (ex.: dia 18) entram automaticamente na fatura do mês atual; compras após o fechamento entram automaticamente na fatura do mês seguinte.
  - Cálculo automático da data de vencimento real (`dueDay < closingDay` avança para o mês seguinte) e consolidação de faturas por cartão e mês.
- **Edição e "+ Acrescentar Valor" (`src/components/TransactionModal.tsx`, `src/components/AddAmountModal.tsx`, `src/context/FinanceContext.tsx`):**
  - Adicionado modo de **Edição completa** em qualquer lançamento (incluindo vincular/desvincular cartão de crédito e editar observações).
  - Adicionado modal rápido **"+ Acrescentar Valor"** (`AddAmountModal`) que soma o novo gasto ao lançamento existente e registra o histórico com data e motivo nas observações.
- **Cartões e Contas a Pagar Consolidados (`src/components/CardsView.tsx`, `src/components/BillsView.tsx`):**
  - Em **Cartões**, exibido total da fatura real do mês, data de vencimento, botão **"+ Lançar na Fatura"** e lista expansível de **Itens da Fatura** com edição, acréscimo e exclusão.
  - Em **A Pagar e Receber**, lançamentos de cartão são consolidados em uma única linha por fatura (`Fatura Consolidada`) com expansão dos itens e pagamento da fatura em 1 clique.
- **Busca Avançada com Totalizador (`src/components/TransactionsView.tsx`):**
  - Novos filtros por **Período** (`Mês pela Data da Compra`, `Mês pela Fatura/Pagamento`, `Todos os Meses`) e por **Cartão / Carteira**.
  - Barra totalizadora dinâmica exibindo quantidade de itens, receitas, despesas e saldo do filtro em tempo real.

### Principais arquivos impactados
- `src/utils/invoice.ts`, `src/utils/invoice.test.ts`
- `src/context/FinanceContext.tsx`
- `src/components/TransactionModal.tsx`, `src/components/AddAmountModal.tsx`, `src/components/AddAmountModal.test.tsx`
- `src/components/CardsView.tsx`, `src/components/BillsView.tsx`, `src/components/TransactionsView.tsx`, `src/components/TransactionsView.test.tsx`
- `src/App.tsx`

### Status dos testes e build
- **ESLint (`npm run lint`):** Aprovado (0 erros).
- **Testes (`npm test`):** 12/12 arquivos de teste aprovados.
- **Build (`npm run build`):** Aprovado (`tsc -b && vite build`).

---

## 18/12/2026 — Correção do Badge de Status Pago/Recebido em Contas (`BillsView`)

### Resumo do que foi alterado
- Corrigido bug visual em `src/components/BillsView.tsx` onde contas já liquidadas (`status === 'paid'`) exibiam o badge `"A Pagar"` / `"A Receber"` em vez de `"Pago"` / `"Recebido"` (e `"Fatura Paga"` para faturas consolidadas já quitadas).
- Atualizado teste em `src/components/BillsView.test.tsx` garantindo que contas no filtro `Pagas / Recebidas` exibam o badge `"Pago"` e não `"A Pagar"`.

### Principais arquivos impactados
- `src/components/BillsView.tsx`
- `src/components/BillsView.test.tsx`

### Status dos testes e build
- **ESLint (`npm run lint`):** Aprovado (0 erros).
- **Testes (`npm test`):** 12/12 arquivos de teste aprovados.
- **Build (`npm run build`):** Aprovado (`tsc -b && vite build`).
