create table if not exists public.assinaturas (
  user_id uuid primary key references auth.users(id) on delete cascade,
  trial_ate timestamptz not null default (now() + interval '7 days'),
  ativo_ate timestamptz,
  criado_em timestamptz not null default now()
);

alter table public.assinaturas enable row level security;

create policy "usuario le propria assinatura" on public.assinaturas
  for select to authenticated
  using ((select auth.uid()) = user_id);

grant select on public.assinaturas to authenticated;

create or replace function public.pode_usar_app(p_user_id uuid)
returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from auth.users u
    left join public.assinaturas a on a.user_id = u.id
    where u.id = p_user_id
      and (
        coalesce(a.trial_ate, u.created_at + interval '7 days') >= now()
        or (a.ativo_ate is not null and a.ativo_ate >= now())
      )
  )
$$;

grant execute on function public.pode_usar_app(uuid) to authenticated;

drop policy if exists "dono acessa" on public.orcamentos;

create policy "dono le proprios orcamentos" on public.orcamentos
  for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "dono cria com acesso valido" on public.orcamentos
  for insert to authenticated
  with check ((select auth.uid()) = user_id and public.pode_usar_app((select auth.uid())));

create policy "dono atualiza com acesso valido" on public.orcamentos
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id and public.pode_usar_app((select auth.uid())));

create policy "dono apaga proprios orcamentos" on public.orcamentos
  for delete to authenticated
  using ((select auth.uid()) = user_id);
