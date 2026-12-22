create table public.orcamentos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id),
  cliente text not null,
  telefone text not null,
  servico text not null,
  valor numeric(10,2) not null check (valor > 0),
  chave_pix text not null,
  status text not null default 'enviado'
    check (status in ('enviado','aprovado','pago')),
  pago_em timestamptz,
  criado_em timestamptz not null default now()
);

alter table public.orcamentos enable row level security;

create policy "dono acessa" on public.orcamentos
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.orcamentos to authenticated;

-- O cliente, sem login, só enxerga o orçamento cujo link recebeu
create function public.ver_orcamento(p_id uuid)
returns table (cliente text, servico text, valor numeric, status text, chave_pix text)
language sql security definer set search_path = '' as $$
  select o.cliente, o.servico, o.valor, o.status, o.chave_pix
  from public.orcamentos o where o.id = p_id
$$;

create function public.aprovar_orcamento(p_id uuid)
returns void
language sql security definer set search_path = '' as $$
  update public.orcamentos set status = 'aprovado'
  where id = p_id and status = 'enviado'
$$;

grant execute on function public.ver_orcamento(uuid) to anon, authenticated;
grant execute on function public.aprovar_orcamento(uuid) to anon, authenticated;