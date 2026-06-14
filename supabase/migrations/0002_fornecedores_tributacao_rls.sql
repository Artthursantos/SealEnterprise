-- RLS para as tabelas fiscais (fornecedores + histórico de preços/margens).
-- Sem estas policies, o navegador (chave anon / sessão autenticada) não consegue
-- ler nem gravar nessas tabelas, mesmo sendo admin — só o role `postgres` do
-- SQL Editor enxerga os dados (ele ignora RLS).
--
-- Aplicar no Supabase SQL Editor ou via `supabase db push`.
-- Reaproveita a função public.is_admin() criada em 0001_retailers_price_tables.sql.

-- 1) Habilita RLS (idempotente)
alter table public.fornecedores enable row level security;
alter table public.produto_precos_historico enable row level security;

-- 2) Fornecedores --------------------------------------------------------------

-- Admin pode tudo (ler/criar/editar/excluir) na tabela de fornecedores.
drop policy if exists fornecedores_admin_all on public.fornecedores;
create policy fornecedores_admin_all
on public.fornecedores
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

-- 3) Histórico de preços/margens ----------------------------------------------

-- Admin pode tudo no histórico de preços (a aba Tributação lê, marca vigente=false
-- e insere o novo registro vigente).
drop policy if exists produto_precos_historico_admin_all on public.produto_precos_historico;
create policy produto_precos_historico_admin_all
on public.produto_precos_historico
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());
