-- Manual provisioning after approval. A calculator selection never grants access.
create table public.essentials_lya_access (
 owner_id uuid primary key references auth.users(id) on delete cascade,
 enabled boolean not null default false,
 phone_line text unique check (phone_line ~ '^\+[1-9][0-9]{7,14}$'),
 minutes smallint not null default 0 check (minutes in (0,50,100)),
 check ((minutes=0)=(phone_line is null))
);
create table public.essentials_lya_calls (
 sid text primary key check(sid ~ '^CA[0-9A-Fa-f]{32}$'),
 owner_id uuid not null references public.essentials_lya_access(owner_id) on delete cascade,
 created_at timestamptz not null default now(),
 caller text check (caller ~ '^\+[1-9][0-9]{7,14}$'),
 topic text check(topic in ('Repair','Leasing','General')),
 duration_seconds integer check (duration_seconds between 0 and 999999),
 handled boolean not null default false
);
create index essentials_lya_callbacks on public.essentials_lya_calls(owner_id,created_at desc);
alter table public.essentials_lya_access enable row level security;
alter table public.essentials_lya_calls enable row level security;
revoke all on public.essentials_lya_access,public.essentials_lya_calls from anon,authenticated,public;
grant select on public.essentials_lya_access to authenticated;
grant select,update(handled) on public.essentials_lya_calls to authenticated;
grant select,insert,update,delete on public.essentials_lya_access,public.essentials_lya_calls to service_role;
create policy my_lya_access on public.essentials_lya_access for select to authenticated using(owner_id=(select auth.uid()));
create policy my_callbacks on public.essentials_lya_calls for select to authenticated using(owner_id=(select auth.uid()) and topic is not null);
create policy resolve_callbacks on public.essentials_lya_calls for update to authenticated using(owner_id=(select auth.uid()) and topic is not null) with check(owner_id=(select auth.uid()));
-- Single short greeting + one Gather + confirmation. Reserve one minute per
-- answered call. No outbound leg, recording or automatic overage.
create function public.essentials_reception(p_line text,p_sid text,p_topic text,p_caller text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare a public.essentials_lya_access; c public.essentials_lya_calls;
begin
 select * into a from public.essentials_lya_access where phone_line=p_line and minutes>0 for update;
 if not found then return false; end if;
 select * into c from public.essentials_lya_calls where sid=p_sid;
 if found then
  if c.owner_id<>a.owner_id or c.created_at<now()-interval '2 minutes' then return false; end if;
  if p_topic is null then return c.topic is null; end if;
  if c.topic is not null then return c.topic=p_topic and c.caller=p_caller; end if;
  if p_caller is null then return false; end if;
  update public.essentials_lya_calls set caller=p_caller,topic=p_topic where sid=p_sid;
  return true;
 end if;
 if p_topic is not null then return false; end if;
 if (select coalesce(sum(greatest(1,(coalesce(duration_seconds,60)+59)/60)),0) from public.essentials_lya_calls where owner_id=a.owner_id and created_at>=date_trunc('month',now(),'America/Toronto'))>=a.minutes then return false; end if;
 insert into public.essentials_lya_calls(sid,owner_id) values(p_sid,a.owner_id);
 return true;
end $$;
revoke all on function public.essentials_reception(text,text,text,text) from anon,authenticated,public;
grant execute on function public.essentials_reception(text,text,text,text) to service_role;

-- Reconcile the reservation with the authenticated final duration. Idempotent on retries.
create function public.essentials_call_duration(p_line text,p_sid text,p_seconds integer)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
 update public.essentials_lya_calls c set duration_seconds=p_seconds
 from public.essentials_lya_access a where a.owner_id=c.owner_id and a.phone_line=p_line
 and c.sid=p_sid and c.duration_seconds is null;
 return found;
end $$;
revoke all on function public.essentials_call_duration(text,text,integer) from public,anon,authenticated;
grant execute on function public.essentials_call_duration(text,text,integer) to service_role;
