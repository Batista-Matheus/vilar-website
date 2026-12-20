-- Each unit record represents one tenancy. A new occupant gets a new record.
-- Physical slots can be reused when an old tenancy is archived.
create table public.essentials_units (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 slot smallint check(slot between 1 and 25),
 label text not null check(length(trim(label)) between 1 and 120),
 occupant text not null check(length(trim(occupant)) between 1 and 100),
 email text not null default '' check(length(email)<=254),
 rent integer not null check(rent between 1 and 99999999),
 start_month text not null check(start_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
 end_month text check(end_month ~ '^[0-9]{4}-(0[1-9]|1[0-2])$' and end_month>=start_month),
 shared boolean not null default false,
 tenant_id uuid references auth.users(id) on delete set null,
 unique(owner_id,slot),
 check ((slot is null)=(end_month is not null)),
 check(not shared or slot is not null)
);
create index essentials_resident on public.essentials_units(tenant_id);
create table public.essentials_entries (
 id uuid primary key default gen_random_uuid(),
 unit_id uuid not null references public.essentials_units(id) on delete cascade,
 author_id uuid default auth.uid() references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 kind text not null check(kind in ('payment','expense','message','repair','document','inspection')),
 amount integer not null default 0,
 period text not null check(period ~ '^[0-9]{4}-(0[1-9]|1[0-2])$'),
 day date not null,
 note text not null check(length(trim(note)) between 1 and 1800),
 status text not null default '',
 attachment text check(length(attachment)<=160),
 payload text check(length(payload)<=2850000 and payload ~ '^data:(image/(png|jpeg|webp)|application/pdf);base64,'),
 check((payload is null)=(attachment is null)),
 check(attachment is null or kind in ('document','inspection','repair')),
 check(case when kind='repair' then status in ('Open','Scheduled','Complete') else status='' end),
 check(case when kind in ('payment','expense') then amount between 1 and 99999999 else amount=0 end)
);
create index essentials_unit_history on public.essentials_entries(unit_id,created_at desc);
create index essentials_author on public.essentials_entries(author_id);
alter table public.essentials_units enable row level security;
alter table public.essentials_entries enable row level security;
revoke all on public.essentials_units,public.essentials_entries from anon, authenticated, public;
grant select,insert(id,slot,label,occupant,email,rent,start_month),update(shared,slot,end_month) on public.essentials_units to authenticated;
grant select,insert(id,unit_id,kind,amount,period,day,note,status,attachment,payload),update(status) on public.essentials_entries to authenticated;

-- Resolve a verified tenant once, only on explicit sharing. Never use editable JWT metadata.
create schema if not exists essentials_private;
revoke all on schema essentials_private from public, anon, authenticated;
create function essentials_private.bind_tenant() returns trigger
 language plpgsql security definer set search_path='' as $$
begin
 if old.slot is null then raise exception 'Archived tenancy'; end if;
 if new.shared and not old.shared then
  select id into new.tenant_id from auth.users where lower(email)=lower(trim(new.email))
   and email_confirmed_at is not null and id<>new.owner_id and deleted_at is null;
  if new.tenant_id is null then raise exception 'Tenant must first create and confirm their own account.'; end if;
 elsif not new.shared then new.tenant_id:=null;
 end if;
 return new;
end; $$;
revoke all on function essentials_private.bind_tenant() from public, anon, authenticated;
create trigger essentials_bind before update of shared,slot,end_month on public.essentials_units
 for each row execute function essentials_private.bind_tenant();

create policy essentials_participants on public.essentials_units for select to authenticated
 using(owner_id=(select auth.uid()) or (shared and tenant_id=(select auth.uid())));
create policy essentials_create on public.essentials_units for insert to authenticated
 with check(owner_id=(select auth.uid()) and slot is not null and coalesce((select auth.jwt()->>'is_anonymous'),'false')='false');
create policy essentials_manage on public.essentials_units for update to authenticated
 using(owner_id=(select auth.uid())) with check(owner_id=(select auth.uid()));
create policy essentials_read_entries on public.essentials_entries for select to authenticated using(
 exists(select 1 from public.essentials_units u where u.id=unit_id and
 (u.owner_id=(select auth.uid()) or (u.shared and u.tenant_id=(select auth.uid()) and kind in ('payment','message','repair')))));
create policy essentials_append on public.essentials_entries for insert to authenticated with check(
 author_id=(select auth.uid()) and exists(select 1 from public.essentials_units u
 where u.id=unit_id and u.slot is not null and period>=u.start_month and
 (u.owner_id=(select auth.uid()) or (u.shared and u.tenant_id=(select auth.uid()) and
 (kind='message' or (kind='repair' and status='Open' and (payload is null or payload like 'data:image/%')))))));
create policy essentials_repair on public.essentials_entries for update to authenticated
 using(kind='repair' and exists(select 1 from public.essentials_units u where u.id=unit_id and u.owner_id=(select auth.uid()) and u.slot is not null))
 with check(kind='repair' and exists(select 1 from public.essentials_units u where u.id=unit_id and u.owner_id=(select auth.uid()) and u.slot is not null));
