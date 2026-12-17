-- Keep existing end dates and checkpoint dates. Only new grants use the shorter period.
alter table public.vilar_admin_pilots
  drop constraint vilar_admin_pilots_check,
  add constraint vilar_admin_pilots_duration check (ends-starts in (30,60));

create or replace function public.vilar_approve_pilot(p_actor uuid,p_id text,p_revision int,p_building text,p_address text,p_manager text,p_modules text[])
returns uuid language plpgsql security definer set search_path='' as $$
declare
  r public.vilar_admin_records;
  org uuid; b uuid; manager uuid; company_name text; units_count int;
  today date := (now() at time zone 'America/Toronto')::date;
begin
  if not exists(select from public.vilar_admin_members where user_id=p_actor) then raise exception 'Unauthorized'; end if;
  select * into r from public.vilar_admin_records where id=p_id and kind='lead' for update;
  if not found or r.revision is distinct from p_revision or coalesce(r.body->>'stage','') not in ('New','Contacted','Walkthrough')
    or exists(select from public.vilar_admin_pilots where lead_id=p_id) then raise exception 'Invalid or stale lead'; end if;
  if coalesce(length(trim(p_building)),0) not between 2 and 140 or coalesce(length(trim(p_address)),0) not between 4 and 240
    or p_modules is null or not ('work_orders'=any(p_modules)) or array_position(p_modules,null) is not null
    or not p_modules <@ array['work_orders','unit_turnovers','vendors','compliance_records']
    or cardinality(p_modules)<>(select count(distinct m) from unnest(p_modules) m) then raise exception 'Invalid configuration'; end if;
  if left(p_id,3)='in-' then
    select p.company,p.units into company_name,units_count from public.pilot_requests p where p.id::text=substr(p_id,4);
  else
    company_name:=r.body->>'company'; units_count:=(r.body->>'units')::int;
  end if;
  if coalesce(length(trim(company_name)),0)=0 or coalesce(units_count,0) not between 1 and 1000000 then raise exception 'Invalid building'; end if;
  select u.id into strict manager from auth.users u where lower(u.email)=lower(trim(p_manager)) and u.email_confirmed_at is not null
    and u.deleted_at is null and (u.banned_until is null or u.banned_until<now()) and not coalesce(u.is_anonymous,false)
    and u.id<>p_actor and not exists(select from public.vilar_admin_members a where a.user_id=u.id)
    and not exists(select from public.user_roles a where a.user_id=u.id)
    and not exists(select from public.vilar_admin_invites a where a.user_id=u.id)
    and not exists(select from public.vilar_admin_pilots a where a.manager_id=u.id)
    for update;
  insert into public.organizations(name) values(company_name) returning id into org;
  insert into public.buildings(organization_id,name,address,total_units,slug)
    values(org,trim(p_building),trim(p_address),units_count,'pilot-'||gen_random_uuid()) returning id into b;
  insert into public.vilar_admin_pilots(lead_id,organization_id,building_id,building,manager_id,manager_email,modules,starts,ends,approved_by)
    values(p_id,org,b,trim(p_building),manager,lower(trim(p_manager)),p_modules,today,today+30,p_actor);
  update public.vilar_admin_records set revision=revision+1,changed_by=p_actor,changed_at=now(),
    body=body||jsonb_build_object('stage','Pilot','start',today,'follow',today+15,'next','Mid-pilot review','pilotDays',30)
    where id=p_id;
  return b;
end;
$$;
revoke all on function public.vilar_approve_pilot(uuid,text,int,text,text,text,text[]) from public,anon,authenticated;
grant execute on function public.vilar_approve_pilot(uuid,text,int,text,text,text,text[]) to service_role;

-- A manager can only use the grant bound to their Auth ID. Never accept tenant IDs from the client.
create or replace function public.vilar_onboard(p_actor uuid,p_id text,p_revision int,p_building text,p_address text,p_manager text,p_modules text[],p_units text[])
returns uuid language plpgsql security definer set search_path='' as $$
declare
  r public.vilar_admin_records;
  org uuid; b uuid; manager uuid; company_name text; units_count int;
  today date := (now() at time zone 'America/Toronto')::date;
begin
  if not exists(select from public.vilar_admin_members where user_id=p_actor) then raise exception 'Unauthorized'; end if;
  select * into r from public.vilar_admin_records where id=p_id and kind='lead' for update;
  if not found or r.revision is distinct from p_revision or coalesce(r.body->>'stage','') not in ('New','Contacted','Walkthrough')
    or exists(select from public.vilar_admin_pilots where lead_id=p_id) then raise exception 'Invalid or stale lead'; end if;
  if coalesce(length(trim(p_building)),0) not between 2 and 140 or coalesce(length(trim(p_address)),0) not between 4 and 240
    or p_modules is null or not ('work_orders'=any(p_modules)) or array_position(p_modules,null) is not null
    or not p_modules <@ array['work_orders','unit_turnovers','vendors','compliance_records','inbox','amenities','parking','inspections','triage','access','finance','insights']
    or cardinality(p_modules)<>(select count(distinct m) from unnest(p_modules) m) then raise exception 'Invalid configuration'; end if;
  if left(p_id,3)='in-' then
    select p.company,p.units into company_name,units_count from public.pilot_requests p where p.id::text=substr(p_id,4);
  else
    company_name:=r.body->>'company'; units_count:=(r.body->>'units')::int;
  end if;
  if coalesce(length(trim(company_name)),0)=0 or coalesce(units_count,0) not between 1 and 1000000 then raise exception 'Invalid building'; end if;
  if p_units is null or cardinality(p_units)<>units_count or units_count>5000
    or exists(select 1 from unnest(p_units) u where u is null or u !~ '^[a-zA-Z0-9][a-zA-Z0-9.-]{0,23}$')
    or (select count(distinct upper(u)) from unnest(p_units) u)<>units_count then raise exception 'Invalid units'; end if;
  if coalesce(p_manager,'') !~ '^[a-z0-9._+-]+@[a-z0-9.-]+[.][a-z]+$' or exists(select from public.vilar_admin_invites where email=p_manager)
    then raise exception 'Invalid manager'; end if;
  if exists(select from public.vilar_people where email=p_manager and status<>'revoked') then raise exception 'Assigned';end if;
  if exists(select from auth.users where lower(email)=p_manager) then
  select u.id into strict manager from auth.users u where lower(u.email)=lower(trim(p_manager)) and u.email_confirmed_at is not null
    and u.deleted_at is null and (u.banned_until is null or u.banned_until<now()) and not coalesce(u.is_anonymous,false)
    and u.id<>p_actor and not exists(select from public.vilar_admin_members a where a.user_id=u.id)
    and not exists(select from public.user_roles a where a.user_id=u.id)
    and not exists(select from public.vilar_admin_invites a where a.user_id=u.id)
    and not exists(select from public.vilar_admin_pilots a where a.manager_id=u.id)
    for update;
  end if;
  insert into public.organizations(name) values(company_name) returning id into org;
  insert into public.buildings(organization_id,name,address,total_units,slug)
    values(org,trim(p_building),trim(p_address),units_count,'pilot-'||gen_random_uuid()) returning id into b;
  insert into public.vilar_admin_pilots(lead_id,organization_id,building_id,building,manager_id,manager_email,modules,starts,ends,approved_by,unit_numbers,mail_state)
    values(p_id,org,b,trim(p_building),manager,lower(trim(p_manager)),p_modules,today,today+30,p_actor,p_units,'pending');
  update public.vilar_admin_records set revision=revision+1,changed_by=p_actor,changed_at=now(),
    body=body||jsonb_build_object('stage','Pilot','start',today,'follow',today+15,'next','Mid-pilot review','pilotDays',30)
    where id=p_id;
  return b;
end;
$$;
revoke all on function public.vilar_onboard(uuid,text,int,text,text,text,text[],text[]) from public,anon,authenticated;
grant execute on function public.vilar_onboard(uuid,text,int,text,text,text,text[],text[]) to service_role;
