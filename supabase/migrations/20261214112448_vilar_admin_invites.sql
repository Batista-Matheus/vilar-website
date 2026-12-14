-- Only the database owner can authorize a new mailbox.
create table public.vilar_admin_invites (
  email text primary key check (email = lower(btrim(email))),
  expires_at timestamptz not null default now() + interval '24 hours',
  reserved_at timestamptz,
  user_id uuid unique references auth.users(id) on delete cascade,
  token_digest text unique,
  sent_at timestamptz,
  claimed_at timestamptz
);
alter table public.vilar_admin_invites enable row level security;
revoke all on public.vilar_admin_invites from public, anon, authenticated, service_role;
grant select,update(reserved_at,user_id,token_digest,sent_at,claimed_at) on public.vilar_admin_invites to service_role;
create function public.vilar_finish_invite(p_user uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  insert into public.vilar_admin_members(user_id)
  select u.id from auth.users u join public.vilar_admin_invites i on i.user_id=u.id
  where u.id=p_user and lower(u.email)=i.email and u.email_confirmed_at is not null
    and i.claimed_at > now()-interval '2 minutes' and i.expires_at>now() and i.token_digest is null
    and u.deleted_at is null;
  return found;
end;
$$;
revoke all on function public.vilar_finish_invite(uuid) from public,anon,authenticated;
grant execute on function public.vilar_finish_invite(uuid) to service_role;
notify pgrst,'reload schema';
