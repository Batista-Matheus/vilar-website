-- Additive. Does not change the website intake table, policies or existing Auth users.
create table public.vilar_admin_members (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table public.vilar_admin_records (
  id text primary key,
  kind text not null check (kind in ('lead','cost')),
  body jsonb not null check (jsonb_typeof(body) = 'object'),
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  changed_by uuid not null,
  changed_at timestamptz not null default now()
);
create table public.vilar_admin_traffic (
  day date primary key,
  visits bigint not null default 0,
  demos bigint not null default 0
);
alter table public.vilar_admin_members enable row level security;
alter table public.vilar_admin_records enable row level security;
alter table public.vilar_admin_traffic enable row level security;
revoke all on public.vilar_admin_members, public.vilar_admin_records, public.vilar_admin_traffic from public, anon, authenticated;
grant select on public.vilar_admin_members to service_role;
grant select,insert,update on public.vilar_admin_records, public.vilar_admin_traffic to service_role;

-- Keep inbox keys stable across JSON and CRM records.
create function public.vilar_admin_inbox()
returns table (id text, name text, company text, email text, units int, notes text, received text)
language sql stable security invoker set search_path = '' as $$
  select p.id::text, p.name::text, p.company::text, p.email::text, p.units::integer,
         p.notes::text, p.created_at::text
  from public.pilot_requests p
$$;
create function public.vilar_admin_count(metric text)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if metric is null or metric not in ('visit','demo_session') then raise exception 'Unknown metric'; end if;
  insert into public.vilar_admin_traffic as t (day,visits,demos)
  values ((now() at time zone 'America/Toronto')::date,(metric='visit')::int,(metric='demo_session')::int)
  on conflict (day) do update set visits=t.visits+excluded.visits, demos=t.demos+excluded.demos;
end;
$$;
revoke all on function public.vilar_admin_inbox(), public.vilar_admin_count(text) from public, anon, authenticated;
grant execute on function public.vilar_admin_inbox(), public.vilar_admin_count(text) to service_role;
notify pgrst, 'reload schema';

