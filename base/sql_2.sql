alter table public.orcamentos
  add column if not exists detalhes text,
  add column if not exists prazo_dias integer not null default 3,
  add column if not exists valido_ate date;

drop function if exists public.ver_orcamento(uuid);

create function public.ver_orcamento(p_id uuid)
returns table (
  cliente text,
  servico text,
  detalhes text,
  valor numeric,
  prazo_dias integer,
  valido_ate date,
  status text,
  chave_pix text
)
language sql security definer set search_path = '' as $$
  select o.cliente, o.servico, o.detalhes, o.valor, o.prazo_dias, o.valido_ate, o.status, o.chave_pix
  from public.orcamentos o
  where o.id = p_id
$$;

create or replace function public.aprovar_orcamento(p_id uuid)
returns void
language sql security definer set search_path = '' as $$
  update public.orcamentos
  set status = 'aprovado'
  where id = p_id
    and status = 'enviado'
    and (valido_ate is null or valido_ate >= current_date)
$$;

grant execute on function public.ver_orcamento(uuid) to anon, authenticated;
grant execute on function public.aprovar_orcamento(uuid) to anon, authenticated;
