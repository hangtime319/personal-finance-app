Economizaê (MVP) 💰

Um aplicativo moderno, seguro e intuitivo para gestão financeira pessoal. O Economizaê permite que os usuários assumam o controle de seus gastos, acompanhem suas receitas e não fechem o mês no vermelho, tudo isso com uma interface limpa e foco total na privacidade dos dados.

🚀 Funcionalidades Principais

Gestão de Transações: Cadastro de entradas e saídas com categorias.

Alertas Inteligentes: Aviso visual contextual quando o usuário consome 90% da sua receita mensal (alerta de 10% de saldo restante).

Filtros Avançados: Filtragem rápida de transações por categoria na tela de Extrato e navegação temporal por Popover de meses e anos.

Onboarding Automático: Injeção instantânea de categorias padrão de gastos assim que uma nova conta é criada.

Segurança e LGPD:

Proteção contra enumeração de e-mails (evita que bots descubram contas ativas).

Modal dedicado e transparente com Termos de Uso e Política de Privacidade (conformidade com LGPD).

Isolamento Total de Dados (RLS): Banco de dados blindado onde cada usuário só tem acesso absoluto aos próprios dados, garantido via Row Level Security do PostgreSQL.

🛠️ Tecnologias Utilizadas

Front-end: React.js, Vite, Tailwind CSS, Lucide React (Ícones).

Back-end & Banco de Dados: Supabase (PostgreSQL, Supabase Auth).

Qualidade: Testes End-to-End (E2E) configurados para garantia de estabilidade de fluxos críticos.

Hospedagem (Target): Vercel.

⚙️ Como executar o projeto localmente

Clone o repositório:

git clone https://github.com/seu-usuario/economizae.git


Instale as dependências:

cd economizae
npm install


Configure as Variáveis de Ambiente:
Crie um arquivo .env.local na raiz do projeto e adicione suas chaves do Supabase:

VITE_SUPABASE_URL=sua_url_do_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anon_do_supabase


Inicie o servidor de desenvolvimento:

npm run dev


🔒 Segurança

Este projeto adota a arquitetura de Row Level Security (RLS). Todas as tabelas (categories, transactions) possuem políticas estritas que validam o ID do usuário autenticado (auth.uid()) antes de qualquer operação de SELECT, INSERT, UPDATE ou DELETE.

