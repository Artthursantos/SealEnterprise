-- Retailers (lojistas) + price tables by UF
-- Apply in Supabase SQL editor or via `supabase db push`.

create extension if not exists pgcrypto;

-- 1) Retailers table
create table if not exists public.lojistas (
  id uuid primary key references auth.users(id) on delete cascade,

  -- Dados da empresa
  cnpj text not null,
  razao_social text not null,
  nome_fantasia text not null,
  inscricao_estadual text not null,
  inscricao_municipal text null,

  -- Endereço
  cep text not null,
  rua text not null,
  numero text not null,
  complemento text null,
  bairro text not null,
  cidade text not null,
  estado_uf char(2) not null,

  -- Responsável
  nome_titular text not null,
  email text not null,
  telefone text not null,

  -- Aprovação
  status_aprovacao text not null default 'pendente' check (status_aprovacao in ('pendente','aprovado','reprovado')),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists lojistas_estado_uf_idx on public.lojistas (estado_uf);
create index if not exists lojistas_status_aprovacao_idx on public.lojistas (status_aprovacao);

-- updated_at trigger helper
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_lojistas_updated_at on public.lojistas;
create trigger trg_lojistas_updated_at
before update on public.lojistas
for each row
execute function public.set_updated_at();


-- 2) Price tables by state
create table if not exists public.tabelas_precos (
  id uuid primary key default gen_random_uuid(),
  estado_uf char(2) not null,
  produto_id uuid not null references public.products(id) on delete cascade,
  preco numeric(12,2) not null,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  constraint tabelas_precos_uf_produto_unique unique (estado_uf, produto_id)
);

create index if not exists tabelas_precos_estado_uf_idx on public.tabelas_precos (estado_uf);
create index if not exists tabelas_precos_produto_id_idx on public.tabelas_precos (produto_id);

drop trigger if exists trg_tabelas_precos_updated_at on public.tabelas_precos;
create trigger trg_tabelas_precos_updated_at
before update on public.tabelas_precos
for each row
execute function public.set_updated_at();


-- 3) RLS policies
alter table public.lojistas enable row level security;
alter table public.tabelas_precos enable row level security;

-- Lojista can read own data
drop policy if exists lojistas_select_own on public.lojistas;
create policy lojistas_select_own
on public.lojistas
for select
to authenticated
using (id = auth.uid());

-- Lojista can insert only own row (signup flow)
drop policy if exists lojistas_insert_own on public.lojistas;
create policy lojistas_insert_own
on public.lojistas
for insert
to authenticated
with check (id = auth.uid());

-- (Optional) allow owner to update own data except approval status.
-- Keeping it locked by default (no update policy) is simpler and safer.

-- Approved retailers can see only their UF price table
drop policy if exists tabelas_precos_select_for_approved_retailer on public.tabelas_precos;
create policy tabelas_precos_select_for_approved_retailer
on public.tabelas_precos
for select
to authenticated
using (
  exists (
    select 1
    from public.lojistas l
    where l.id = auth.uid()
      and l.status_aprovacao = 'aprovado'
      and l.estado_uf = tabelas_precos.estado_uf
  )
);

-- Admin operations (requires profiles table with role='admin')
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1 from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
  );
$$;

-- Admin operations on lojistas
drop policy if exists lojistas_admin_all on public.lojistas;
create policy lojistas_admin_all
on public.lojistas
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists tabelas_precos_admin_all on public.tabelas_precos;
create policy tabelas_precos_admin_all
on public.tabelas_precos
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());
