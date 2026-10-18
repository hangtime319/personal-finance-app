# Economizaê (MVP) 💰

> 🌐 **Deploy em Produção:** [https://personal-finance-app-jade-delta.vercel.app](https://personal-finance-app-jade-delta.vercel.app/)

Um aplicativo moderno, seguro e intuitivo para gestão financeira pessoal. O Economizaê permite que os usuários assumam o controle de seus gastos, acompanhem suas receitas e não fechem o mês no vermelho, tudo isso com uma interface limpa e foco total na privacidade dos dados.

---

## 🔗 Link de Acesso

Acesse a versão ao vivo do aplicativo diretamente pelo navegador:
👉 **[personal-finance-app-jade-delta.vercel.app](https://personal-finance-app-jade-delta.vercel.app/)**

---

## 🚀 Funcionalidades Principais

- **Gestão de Transações:** Cadastro de entradas e saídas com categorias customizadas.
- **Alertas Inteligentes:** Aviso visual contextual quando o usuário consome 90% da sua receita mensal (alerta de 10% de saldo restante).
- **Filtros Avançados:** Filtragem rápida de transações por categoria na tela de Extrato e navegação temporal por meses e anos.
- **Onboarding Automático:** Injeção instantânea de categorias padrão de gastos assim que uma nova conta é criada.
- **Segurança e LGPD:**
  - Proteção contra enumeração de e-mails (evita que bots descubram contas ativas).
  - Modal dedicado e transparente com Termos de Uso e Política de Privacidade (conformidade com LGPD).
  - **Isolamento Total de Dados (RLS):** Banco de dados blindado onde cada usuário só tem acesso absoluto aos próprios dados, garantido via Row Level Security do PostgreSQL.

---

## 🛠️ Tecnologias Utilizadas

- **Front-end:** React.js, Vite, Tailwind CSS.
- **Back-end & Banco de Dados:** Supabase (PostgreSQL, Supabase Auth).
- **Qualidade & QA:** Playwright (Testes End-to-End automatizados para garantia dos fluxos críticos).
- **Hospedagem & Deploy:** [Vercel](https://personal-finance-app-jade-delta.vercel.app/)

---

## ⚙️ Como Executar o Projeto Localmente

1. **Clone o repositório:**
   ```bash
   git clone https://github.com/hangtime319/personal-finance-app.git
   cd personal-finance-app
   ```

2. **Instale as dependências:**
   ```bash
   npm install
   ```

3. **Configure as Variáveis de Ambiente:**
   Crie um arquivo `.env` (ou `.env.local`) na raiz do projeto com base no `.env.example`:
   ```env
   VITE_SUPABASE_URL=sua_url_do_supabase
   VITE_SUPABASE_ANON_KEY=sua_chave_anon_do_supabase
   ```

4. **Inicie o servidor de desenvolvimento:**
   ```bash
   npm run dev
   ```

5. **Execução de Testes E2E (Playwright):**
   ```bash
   npm run test:e2e
   ```

---

## 🔒 Segurança

Este projeto adota a arquitetura de **Row Level Security (RLS)**. Todas as tabelas (`categories`, `transactions`) possuem políticas estritas que validam o ID do usuário autenticado (`auth.uid()`) antes de qualquer operação de `SELECT`, `INSERT`, `UPDATE` ou `DELETE`.
