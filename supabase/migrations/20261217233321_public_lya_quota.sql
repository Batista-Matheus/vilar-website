-- Paid public assistance. Only a day-scoped HMAC and aggregate counters.
create table public.vilar_public_lya_quota (
  bucket text primary key,
  calls integer not null default 0,
  resets timestamptz not null
);
alter table public.vilar_public_lya_quota enable row level security;
revoke all on table public.vilar_public_lya_quota from public, anon, authenticated;
grant select,insert,update,delete on public.vilar_public_lya_quota to service_role;

create function public.vilar_allow_public_lya(p_bucket text) returns boolean
language plpgsql security invoker set search_path='' as $$
declare at_time timestamptz:=clock_timestamp();
  today integer;
  recent integer;
begin
  if p_bucket is null or p_bucket !~ '^[0-9a-f]{64}$' then return false; end if;
  -- Serialize the two counters in a single short transaction. No external calls.
  insert into public.vilar_public_lya_quota(bucket,resets)
    values('total',date_trunc('day',at_time,'UTC')+interval '1 day') on conflict do nothing;
  select calls into today from public.vilar_public_lya_quota where bucket='total' for update;
  if exists(select 1 from public.vilar_public_lya_quota where bucket='total' and resets<=at_time) then
    update public.vilar_public_lya_quota set calls=0,resets=date_trunc('day',at_time,'UTC')+interval '1 day' where bucket='total';
    today:=0;
  end if;
  delete from public.vilar_public_lya_quota where bucket<>'total' and resets<=at_time;
  if today>=250 then return false; end if;
  insert into public.vilar_public_lya_quota(bucket,resets)
    values(p_bucket,at_time+interval '10 minutes') on conflict do nothing;
  select calls into recent from public.vilar_public_lya_quota where bucket=p_bucket;
  if recent>=12 then return false; end if;
  update public.vilar_public_lya_quota set calls=calls+1 where bucket in ('total',p_bucket);
  return true;
end $$;
revoke all on function public.vilar_allow_public_lya(text) from public,anon,authenticated;
grant execute on function public.vilar_allow_public_lya(text) to service_role;
