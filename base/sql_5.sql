create or replace function public.status_acesso()
returns table (
  pode_usar boolean,
  plano_ativo boolean,
  dias_restantes integer
)
language sql stable security definer set search_path = '' as $$
  select
    (
      coalesce(a.trial_ate, u.created_at + interval '7 days') >= now()
      or (a.ativo_ate is not null and a.ativo_ate >= now())
    ) as pode_usar,
    (a.ativo_ate is not null and a.ativo_ate >= now()) as plano_ativo,
    greatest(
      0,
      ceil(
        extract(
          epoch from (
            greatest(
              coalesce(a.trial_ate, u.created_at + interval '7 days'),
              coalesce(a.ativo_ate, '-infinity'::timestamptz)
            ) - now()
          )
        ) / 86400.0
      )
    )::integer as dias_restantes
  from auth.users u
  left join public.assinaturas a on a.user_id = u.id
  where u.id = auth.uid()
$$;

grant execute on function public.status_acesso() to authenticated;
