alter table public.orcamentos
  add column if not exists recebedor_nome text not null default 'PRESTADOR',
  add column if not exists recebedor_cidade text not null default 'PARNAIBA';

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
  chave_pix text,
  recebedor_nome text,
  recebedor_cidade text
)
language sql security definer set search_path = '' as $$
  select
    o.cliente,
    o.servico,
    o.detalhes,
    o.valor,
    o.prazo_dias,
    o.valido_ate,
    o.status,
    o.chave_pix,
    o.recebedor_nome,
    o.recebedor_cidade
  from public.orcamentos o
  where o.id = p_id
$$;

grant execute on function public.ver_orcamento(uuid) to anon, authenticated;
