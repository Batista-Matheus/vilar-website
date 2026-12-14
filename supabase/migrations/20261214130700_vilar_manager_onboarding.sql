-- No resident data. The pilot owns its ordered list of unique unit identifiers.
alter table public.vilar_admin_pilots
  add column unit_numbers text[],
  add column units_loaded integer generated always as (cardinality(unit_numbers)) stored,
  add column mail_state text check(mail_state in ('pending','sending','sent','failed')),
  add column mailed_at timestamptz,
  add column invite_digest text unique,
  add column valid_until timestamptz,
  add column activated_at timestamptz;
create unique index vilar_managed_email on public.vilar_admin_pilots(lower(manager_email)) where unit_numbers is not null;
create function public.vilar_onboard(p_actor uuid,p_id text,p_revision int,p_building text,p_address text,p_manager text,p_modules text[],p_units text[])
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
  if p_units is null or cardinality(p_units)<>units_count or units_count>5000
    or exists(select 1 from unnest(p_units) u where u is null or u !~ '^[a-zA-Z0-9][a-zA-Z0-9.-]{0,23}$')
    or (select count(distinct upper(u)) from unnest(p_units) u)<>units_count then raise exception 'Invalid units'; end if;
  if coalesce(p_manager,'') !~ '^[a-z0-9._+-]+@[a-z0-9.-]+[.][a-z]+$' or exists(select from public.vilar_admin_invites where email=p_manager)
    then raise exception 'Invalid manager'; end if;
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
    values(p_id,org,b,trim(p_building),manager,lower(trim(p_manager)),p_modules,today,today+60,p_actor,p_units,'pending');
  update public.vilar_admin_records set revision=revision+1,changed_by=p_actor,changed_at=now(),
    body=body||jsonb_build_object('stage','Pilot','start',today,'follow',today+55,'next','Review pilot results')
    where id=p_id;
  return b;
end;
$$;
revoke all on function public.vilar_onboard(uuid,text,int,text,text,text,text[],text[]) from public,anon,authenticated;
grant execute on function public.vilar_onboard(uuid,text,int,text,text,text,text[],text[]) to service_role;
-- Only staff can issue or rotate the invitation. No plaintext token is stored.
create function public.vilar_manager_mail(p_actor uuid,p_id text,p_digest text,p_state text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.vilar_admin_pilots; s text;
begin
  if not exists(select from public.vilar_admin_members where user_id=p_actor)
    or coalesce(p_digest,'') !~ '^[a-f0-9]{64}$' then raise exception 'Unauthorized'; end if;
  select body->>'stage' into s from public.vilar_admin_records where id=p_id for share;
  select * into strict p from public.vilar_admin_pilots where lead_id=p_id and unit_numbers is not null for update;
  if p_state='sending' then
    if not coalesce(s='Customer' or (s='Pilot' and (now() at time zone 'America/Toronto')::date<p.ends),false)
      or p.mailed_at>now()-interval '60 seconds' or p.activated_at is not null then raise exception 'Mail unavailable'; end if;
    update public.vilar_admin_pilots set mail_state='sending',mailed_at=now(),invite_digest=p_digest,
      valid_until=case when p.manager_id is null then now()+interval '48 hours' end where lead_id=p_id;
    return jsonb_build_object('email',p.manager_email,'newAccount',p.manager_id is null,'building',p.building,'ends',p.ends);
  elsif p_state in ('sent','failed') then
    update public.vilar_admin_pilots set mail_state=p_state,invite_digest=case when manager_id is null then p_digest end
      where lead_id=p_id and invite_digest=p_digest and mail_state='sending';
    return '{}'::jsonb;
  end if;
  raise exception 'Invalid state';
end;
$$;

-- Validate the mailbox token before account creation and again at binding.
create function public.vilar_claim_manager(p_digest text,p_user uuid)
returns text language plpgsql security definer set search_path='' as $$
declare p public.vilar_admin_pilots;
begin
  select a.* into p from public.vilar_admin_pilots a join public.vilar_admin_records r on r.id=a.lead_id
    where a.invite_digest=p_digest and a.valid_until>now() and a.manager_id is null and a.activated_at is null
    and (r.body->>'stage'='Customer' or (r.body->>'stage'='Pilot' and (now() at time zone 'America/Toronto')::date<a.ends))
    and not exists(select from public.vilar_admin_invites i where i.email=a.manager_email)
    for update of a;
  if not found then return null; end if;
  if p_user is not null then
    if not exists(select from auth.users u where u.id=p_user and lower(u.email)=p.manager_email
      and u.email_confirmed_at is not null and u.deleted_at is null and not coalesce(u.is_anonymous,false)
      and (u.banned_until is null or u.banned_until<now())
      and not exists(select from public.vilar_admin_members m where m.user_id=u.id)
      and not exists(select from public.user_roles m where m.user_id=u.id)
      and not exists(select from public.vilar_admin_invites m where m.user_id=u.id)) then return null; end if;
    update public.vilar_admin_pilots set manager_id=p_user,invite_digest=null,valid_until=null,activated_at=now(),mail_state='sent'
      where lead_id=p.lead_id;
  end if;
  return p.manager_email;
end;
$$;
revoke all on function public.vilar_manager_mail(uuid,text,text,text),public.vilar_claim_manager(text,uuid) from public,anon,authenticated;
grant execute on function public.vilar_manager_mail(uuid,text,text,text),public.vilar_claim_manager(text,uuid) to service_role;
create or replace function public.vilar_pilot_workspace(p_module text default 'work_orders',p_action text default 'list',
  p_label text default '', p_detail text default '', p_id uuid default null, p_state text default '')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  p public.vilar_admin_pilots; stage_name text; result jsonb; items jsonb; changed int;
  actor uuid:=auth.uid(); today date:=(now() at time zone 'America/Toronto')::date;
begin
  select a.* into p from public.vilar_admin_pilots a join auth.users u on u.id=a.manager_id
    where a.manager_id=actor and lower(u.email)=a.manager_email and u.email_confirmed_at is not null and u.deleted_at is null
      and (u.banned_until is null or u.banned_until<now())
      and not exists(select from public.user_roles r where r.user_id=actor)
      and not exists(select from public.vilar_admin_members m where m.user_id=actor);
  if not found then return null; end if;
  select body->>'stage' into stage_name from public.vilar_admin_records where id=p.lead_id for share;
  result:=jsonb_build_object('building',p.building,'modules',p.modules,'ends',p.ends,'paid',stage_name='Customer');
  if not coalesce(stage_name='Customer' or (stage_name='Pilot' and today>=p.starts and today<p.ends),false)
    then return result||jsonb_build_object('active',false,'items','[]'::jsonb); end if;
  if p_module is null or not p_module=any(p.modules) or p_action is null or p_action not in ('list','create','advance')
    then raise exception 'Module unavailable'; end if;
  if p_action='create' then
    if p.unit_numbers is not null and (
      (p_module='unit_turnovers' and not coalesce(trim(p_label)=any(p.unit_numbers),false)) or
      (p_module='work_orders' and coalesce(trim(p_detail),'')<>'' and not trim(p_detail)=any(p.unit_numbers)))
      then raise exception 'Unknown unit'; end if;
    if coalesce(length(trim(p_label)),0) not between 1 and 150 or length(p_detail)>120 then raise exception 'Missing fields'; end if;
    case p_module
      when 'work_orders' then insert into public.work_orders(organization_id,building_id,title,unit_number,source,created_by)
        values(p.organization_id,p.building_id,trim(p_label),nullif(trim(p_detail),''),'manager',actor);
      when 'unit_turnovers' then insert into public.unit_turnovers(organization_id,building_id,unit_number) values(p.organization_id,p.building_id,trim(p_label));
      when 'compliance_records' then insert into public.compliance_records(organization_id,building_id,title,category)
        values(p.organization_id,p.building_id,trim(p_label),coalesce(nullif(trim(p_detail),''),'General'));
      when 'vendors' then insert into public.vendors(organization_id,building_id,company_name) values(p.organization_id,p.building_id,trim(p_label));
      else raise exception 'Unsupported module';
    end case;
  elsif p_action='advance' then
    case p_module
      when 'work_orders' then update public.work_orders set status=case status when 'open' then 'in_progress' else 'closed' end,
        updated_at=now(),closed_at=case when status='in_progress' then now() end
        where id=p_id and building_id=p.building_id and organization_id=p.organization_id and status=p_state and status in ('open','in_progress');
      when 'unit_turnovers' then update public.unit_turnovers set stage=case stage when 'inspection' then 'repairs' when 'repairs' then 'paint' when 'paint' then 'clean' else 'ready' end
        where id=p_id and building_id=p.building_id and organization_id=p.organization_id and stage=p_state and stage in ('inspection','repairs','paint','clean');
      when 'compliance_records' then update public.compliance_records set status='completed'
        where id=p_id and building_id=p.building_id and organization_id=p.organization_id and status=p_state and status='pending';
      when 'vendors' then update public.vendors set checked_in_at=case when checked_in_at is null then now() end
        where id=p_id and building_id=p.building_id and organization_id=p.organization_id and (case when checked_in_at is null then 'off site' else 'on site' end)=p_state;
      else raise exception 'Unsupported module';
    end case;
    get diagnostics changed=row_count;
    if changed<>1 then raise exception 'Refresh the record'; end if;
  end if;
  select jsonb_agg(to_jsonb(t)-'created_at' order by t.created_at desc) into items from (
    select id,title as label,unit_number as detail,status as state,created_at from public.work_orders
      where p_module='work_orders' and building_id=p.building_id and organization_id=p.organization_id
    union all select id,unit_number,'',stage,created_at from public.unit_turnovers
      where p_module='unit_turnovers' and building_id=p.building_id and organization_id=p.organization_id
    union all select id,title,category,status,created_at from public.compliance_records
      where p_module='compliance_records' and building_id=p.building_id and organization_id=p.organization_id
    union all select id,company_name,'',case when checked_in_at is null then 'off site' else 'on site' end,created_at from public.vendors
      where p_module='vendors' and building_id=p.building_id and organization_id=p.organization_id
    order by created_at desc limit 200
  ) t;
  return result||jsonb_build_object('unitNumbers',p.unit_numbers,'address',(select address from public.buildings where id=p.building_id),'active',true,'items',coalesce(items,'[]'::jsonb));
end;
$$;
revoke all on function public.vilar_pilot_workspace(text,text,text,text,uuid,text) from public,anon;
grant execute on function public.vilar_pilot_workspace(text,text,text,text,uuid,text) to authenticated;
notify pgrst,'reload schema';
