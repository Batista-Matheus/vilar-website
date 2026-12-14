-- Pilot directory and workspace records are only available through scoped operations.
create table public.vilar_people (
 id uuid primary key default gen_random_uuid(), lead_id text not null references public.vilar_admin_pilots(lead_id),
 email text not null, display_name text not null, kind text not null check(kind in ('staff','resident')),
 unit_number text, permissions text[] not null, user_id uuid references auth.users(id) on delete set null,
 status text not null default 'draft' check(status in ('draft','sending','sent','failed','active','revoked')),
 digest text unique, expires_at timestamptz, sent_at timestamptz, updated_by uuid not null, updated_at timestamptz not null default now()
);
create unique index vilar_people_one_email on public.vilar_people(email) where status<>'revoked';
create unique index vilar_people_one_user on public.vilar_people(user_id) where status='active';
create index vilar_people_roster on public.vilar_people(lead_id,status);
create table public.vilar_pilot_items(
 id uuid primary key default gen_random_uuid(), lead_id text not null references public.vilar_admin_pilots(lead_id),
 module text not null,label text not null,detail text,state text not null,author_id uuid not null,created_at timestamptz not null default now()
);
create index vilar_items_recent on public.vilar_pilot_items(lead_id,module,created_at desc);
create unique index vilar_one_stall on public.vilar_pilot_items(lead_id,lower(label)) where module='parking' and state='occupied';
create unique index vilar_one_booking on public.vilar_pilot_items(lead_id,lower(label),detail) where module='amenities' and state in ('requested','booked');
create table public.vilar_recovery_limits(user_id uuid primary key references auth.users(id) on delete cascade,requested_at timestamptz not null);
alter table public.vilar_people enable row level security;
alter table public.vilar_pilot_items enable row level security;
alter table public.vilar_recovery_limits enable row level security;
revoke all on public.vilar_people,public.vilar_pilot_items,public.vilar_recovery_limits from public,anon,authenticated,service_role;
create function public.vilar_begin_recovery(p_email text) returns boolean language plpgsql security definer set search_path='' as $$
begin
  insert into public.vilar_recovery_limits(user_id,requested_at)
    select id,now() from auth.users u where lower(u.email)=p_email and u.email_confirmed_at is not null
    and u.deleted_at is null and (u.banned_until is null or u.banned_until<now()) and
     (exists(select from public.vilar_admin_members where user_id=u.id) or exists(select from public.user_roles where user_id=u.id)
      or exists(select from public.vilar_admin_pilots where manager_id=u.id)
      or exists(select from public.vilar_people where user_id=u.id and status='active'))
  on conflict(user_id) do update set requested_at=now() where public.vilar_recovery_limits.requested_at<now()-interval '5 minutes';
  return found;
end;
$$;

create function public.vilar_directory(p_actor uuid,p_lead text,p_action text,p_input jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
declare p public.vilar_admin_pilots; person public.vilar_people; s text; item jsonb; mods text[]; addr text; unit text; typ text; uid uuid;
begin
 if not exists(select from public.vilar_admin_members where user_id=p_actor) then raise exception 'Unauthorized'; end if;
 select body->>'stage' into s from public.vilar_admin_records where id=p_lead for share;
 select * into strict p from public.vilar_admin_pilots where lead_id=p_lead for update;
 if p_action not in ('list','revoke','delivery') and not coalesce(s='Customer' or (s='Pilot' and (now() at time zone 'America/Toronto')::date<p.ends),false) then raise exception 'Inactive'; end if;
 if p_action in ('modules','permissions') then
   mods:=array(select jsonb_array_elements_text(p_input->'modules'));
   if not 'work_orders'=any(mods) or array_position(mods,null) is not null or not mods <@ array['work_orders','unit_turnovers','vendors','compliance_records','inbox','amenities','parking','inspections','triage','access','finance','insights']
     or cardinality(mods)<>(select count(distinct m) from unnest(mods) m) then raise exception 'Check permissions';end if;
   if p_action='modules' then
     update public.vilar_admin_pilots set modules=mods where lead_id=p_lead;
     update public.vilar_people set permissions=array(select x from unnest(permissions) x where x=any(mods)),updated_by=p_actor,updated_at=now()
       where lead_id=p_lead and status<>'revoked';
   else
     if not mods <@ p.modules then raise exception 'Disabled module';end if;
     update public.vilar_people set permissions=mods,updated_by=p_actor,updated_at=now() where lead_id=p_lead and id=(p_input->>'id')::uuid and kind='staff' and status<>'revoked';
     if not found then raise exception 'Unknown employee'; end if;
   end if;
 elsif p_action='import' then
   if jsonb_array_length(p_input) not between 1 and 500 then raise exception 'Import limit';end if;
   for item in select value from jsonb_array_elements(p_input) loop
     addr:=lower(trim(item->>'email')); unit:=trim(item->>'unit');typ:=item->>'kind';
     if coalesce(addr,'') !~ '^[a-z0-9._+-]+@[a-z0-9.-]+[.][a-z]+$' or length(addr)>254 or coalesce(length(trim(item->>'name')),0) not between 1 and 100
       or exists(select from public.vilar_admin_invites where email=addr) or exists(select from public.vilar_admin_pilots where manager_email=addr)
       or exists(select from auth.users u where lower(u.email)=addr and (exists(select from public.user_roles where user_id=u.id) or exists(select from public.vilar_admin_members where user_id=u.id)))
       then raise exception 'Invalid person'; end if;
     if typ='resident' then
       if not coalesce(unit=any(p.unit_numbers),false) then raise exception 'Unknown unit'; end if;
       mods:=array['work_orders','inbox','amenities','access'];
     elsif typ='staff' then
       unit:=null;mods:=array(select jsonb_array_elements_text(item->'modules'));
       if not mods <@ p.modules or not 'work_orders'=any(mods) or array_position(mods,null) is not null then raise exception 'Check employee permissions';end if;
     else raise exception 'Invalid role';end if;
     insert into public.vilar_people(lead_id,email,display_name,kind,unit_number,permissions,updated_by)
       values(p_lead,addr,trim(item->>'name'),typ,unit,mods,p_actor);
   end loop;
 elsif p_action='revoke' then
   update public.vilar_people set status='revoked',digest=null,expires_at=null,updated_at=now(),updated_by=p_actor
     where id=(p_input->>'id')::uuid and lead_id=p_lead;
 elsif p_action='invite' then
   select * into strict person from public.vilar_people where id=(p_input->>'id')::uuid and lead_id=p_lead and status not in ('active','revoked') for update;
   if person.sent_at>now()-interval '1 minute' or coalesce(p_input->>'digest','') !~ '^[a-f0-9]{64}$' then raise exception 'Wait before retrying';end if;
   select id into uid from auth.users where lower(email)=person.email and deleted_at is null and email_confirmed_at is not null;
   if uid is not null and (exists(select from public.user_roles where user_id=uid) or exists(select from public.vilar_admin_members where user_id=uid) or exists(select from public.vilar_admin_pilots where manager_id=uid)) then raise exception 'Account assigned'; end if;
   update public.vilar_people set digest=p_input->>'digest',sent_at=now(),expires_at=now()+interval '48 hours',status='sending',updated_at=now(),updated_by=p_actor where id=person.id;
   return jsonb_build_object('email',person.email,'existing',uid is not null,'kind',person.kind);
 elsif p_action='delivery' then
   update public.vilar_people set status=case when p_input->>'sent'='true' then 'sent' else 'failed' end
      where lead_id=p_lead and digest=p_input->>'digest' and status='sending';
 elsif p_action<>'list' then raise exception 'Invalid action'; end if;
 if p_action<>'list' then return '{"ok":true}'::jsonb; end if;
 return jsonb_build_object('units',p.unit_numbers,'modules',p.modules,'people',coalesce((select jsonb_agg(jsonb_build_object('id',id,'email',email,'name',display_name,'kind',kind,'unit',unit_number,'modules',permissions,'status',case when expires_at<now() and status='sent' then 'expired' else status end) order by display_name) from public.vilar_people where lead_id=p_lead and status<>'revoked'),'[]'::jsonb));
end;
$$;

create function public.vilar_claim_person(p_digest text,p_user uuid) returns text language plpgsql security definer set search_path='' as $$
declare person public.vilar_people;
begin
 select a.* into person from public.vilar_people a join public.vilar_admin_pilots p on p.lead_id=a.lead_id join public.vilar_admin_records r on r.id=a.lead_id
  where a.digest=p_digest and a.expires_at>now() and a.status in ('sent','sending','failed')
    and (r.body->>'stage'='Customer' or (r.body->>'stage'='Pilot' and (now() at time zone 'America/Toronto')::date<p.ends))
    and not exists(select from public.vilar_admin_invites where email=a.email)
    and not exists(select from public.vilar_admin_pilots where manager_email=a.email)
    for update of a;
 if not found then return null; end if;
 if p_user is not null then
   if not exists(select from auth.users u where u.id=p_user and lower(u.email)=person.email and email_confirmed_at is not null and deleted_at is null
    and (u.banned_until is null or u.banned_until<now()) and not coalesce(u.is_anonymous,false)
    and not exists(select from public.user_roles where user_id=p_user) and not exists(select from public.vilar_admin_members where user_id=p_user)
    and not exists(select from public.vilar_admin_pilots where manager_id=p_user)) then return null;end if;
   update public.vilar_people set status='active',digest=null,expires_at=null,user_id=p_user,updated_at=now() where id=person.id;
 end if;
 return person.email;
end;
$$;
revoke all on function public.vilar_directory(uuid,text,text,jsonb),public.vilar_claim_person(text,uuid),public.vilar_begin_recovery(text) from public,anon,authenticated;
grant execute on function public.vilar_directory(uuid,text,text,jsonb),public.vilar_claim_person(text,uuid),public.vilar_begin_recovery(text) to service_role;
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
    values(p_id,org,b,trim(p_building),manager,lower(trim(p_manager)),p_modules,today,today+60,p_actor,p_units,'pending');
  update public.vilar_admin_records set revision=revision+1,changed_by=p_actor,changed_at=now(),
    body=body||jsonb_build_object('stage','Pilot','start',today,'follow',today+55,'next','Review pilot results')
    where id=p_id;
  return b;
end;
$$;
revoke all on function public.vilar_onboard(uuid,text,int,text,text,text,text[],text[]) from public,anon,authenticated;
grant execute on function public.vilar_onboard(uuid,text,int,text,text,text,text[],text[]) to service_role;
create or replace function public.vilar_pilot_workspace(p_module text default 'work_orders',p_action text default 'list',
  p_label text default '', p_detail text default '', p_id uuid default null, p_state text default '')
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  p public.vilar_admin_pilots; stage_name text; result jsonb; items jsonb; changed int;
  person public.vilar_people; kind text:='manager'; initial text; amount numeric; summary jsonb;
  actor uuid:=auth.uid(); today date:=(now() at time zone 'America/Toronto')::date;
begin
  select a.* into p from public.vilar_admin_pilots a join auth.users u on u.id=a.manager_id
    where a.manager_id=actor and lower(u.email)=a.manager_email and u.email_confirmed_at is not null and u.deleted_at is null
      and (u.banned_until is null or u.banned_until<now())
      and not exists(select from public.user_roles r where r.user_id=actor)
      and not exists(select from public.vilar_admin_members m where m.user_id=actor);
  if not found then
    select a.* into person from public.vilar_people a join auth.users u on u.id=a.user_id
     where a.user_id=actor and a.status='active' and lower(u.email)=a.email and u.deleted_at is null and u.email_confirmed_at is not null
     and (u.banned_until is null or u.banned_until<now())
     and not exists(select from public.user_roles where user_id=actor) and not exists(select from public.vilar_admin_members where user_id=actor);
    if not found then return null;end if;
    select * into strict p from public.vilar_admin_pilots where lead_id=person.lead_id;
    kind:=person.kind;
    p.modules:=array(select x from unnest(p.modules) x where x=any(person.permissions));
    if kind='resident' then p.unit_numbers:=array[person.unit_number];end if;
  end if;
  if exists(select from auth.mfa_factors where user_id=actor and status='verified')
    and coalesce(auth.jwt()->>'aal','')<>'aal2' then raise exception 'Second factor required';end if;
  select body->>'stage' into stage_name from public.vilar_admin_records where id=p.lead_id for share;
  result:=jsonb_build_object('role',kind,'building',p.building,'modules',p.modules,'ends',p.ends,'paid',stage_name='Customer');
  if not coalesce(stage_name='Customer' or (stage_name='Pilot' and today>=p.starts and today<p.ends),false)
    then return result||jsonb_build_object('active',false,'items','[]'::jsonb); end if;
  if p_module is null or not p_module=any(p.modules) or p_action is null or p_action not in ('list','create','advance')
    then raise exception 'Module unavailable'; end if;
  if kind='resident' and p_action='advance' then raise exception 'Read only'; end if;
  if p_module='insights' then
    if p_action<>'list' or kind='resident' then raise exception 'Read only'; end if;
    select jsonb_build_object('open',count(*) filter(where status='open'),'progress',count(*) filter(where status='in_progress'),'closed',count(*) filter(where status='closed')) into summary
        from public.work_orders where building_id=p.building_id and organization_id=p.organization_id;
    return result||jsonb_build_object('active',true,'summary',summary,'items','[]'::jsonb);
  end if;
  if p_action='create' then
    if kind='resident' and p_module='work_orders' then p_detail:=person.unit_number; end if;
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
      when 'parking','amenities','inbox','access','finance','triage','inspections' then
        if p_module in ('parking','inspections') and not coalesce(trim(p_detail)=any(p.unit_numbers),false) then raise exception 'Unknown unit';end if;
        if p_module='finance' then
          if coalesce(p_detail,'') !~ '^-?[0-9]{1,8}([.][0-9]{1,2})?$' then raise exception 'Invalid CAD amount';end if;
          amount:=p_detail::numeric;
          if amount=0 then raise exception 'Zero amount';end if;
        end if;
        if p_module in ('access','amenities') and coalesce(p_detail,'') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}$' then raise exception 'Date required';end if;
        if p_module='triage' and not coalesce(p_detail in ('Routine','Urgent','Emergency'),false) then raise exception 'Priority required';end if;
        initial:=case p_module when 'parking' then 'occupied' when 'amenities' then 'requested' when 'finance' then 'posted' when 'access' then 'expected' when 'triage' then 'unassigned' when 'inspections' then 'review' else 'unread' end;
        insert into public.vilar_pilot_items(lead_id,module,label,detail,state,author_id)
        values(p.lead_id,p_module,trim(p_label),trim(p_detail),initial,actor);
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
      when 'parking','amenities','inbox','access','triage','inspections' then
        update public.vilar_pilot_items set state=case state when 'occupied' then 'released' when 'requested' then 'booked' when 'booked' then 'completed'
          when 'expected' then 'arrived' when 'arrived' then 'departed' when 'unassigned' then 'routed' when 'unread' then 'read' when 'review' then 'completed' end
        where id=p_id and lead_id=p.lead_id and module=p_module and state=p_state and state in ('occupied','requested','booked','expected','arrived','unassigned','unread','review');
      else raise exception 'Unsupported module';
    end case;
    get diagnostics changed=row_count;
    if p_module='triage' and changed=1 then
      insert into public.work_orders(organization_id,building_id,title,source,created_by,priority)
      select p.organization_id,p.building_id,label,'manager',actor,case detail when 'Emergency' then 'emergency' when 'Urgent' then 'priority' else 'routine' end
        from public.vilar_pilot_items where id=p_id and lead_id=p.lead_id;
    end if;
    if changed<>1 then raise exception 'Refresh the record'; end if;
  end if;
  if p_module='finance' then
    select jsonb_build_object('balance',coalesce(sum(detail::numeric),0)) into summary from public.vilar_pilot_items where lead_id=p.lead_id and module='finance';
  end if;
  select jsonb_agg(to_jsonb(t)-'created_at' order by t.created_at desc) into items from (
    select id,title as label,unit_number as detail,status as state,created_at from public.work_orders
      where p_module='work_orders' and (kind<>'resident' or (created_by=actor and unit_number=person.unit_number)) and building_id=p.building_id and organization_id=p.organization_id
    union all select id,unit_number,'',stage,created_at from public.unit_turnovers
      where p_module='unit_turnovers' and building_id=p.building_id and organization_id=p.organization_id
    union all select id,title,category,status,created_at from public.compliance_records
      where p_module='compliance_records' and building_id=p.building_id and organization_id=p.organization_id
    union all select id,company_name,'',case when checked_in_at is null then 'off site' else 'on site' end,created_at from public.vendors
      where p_module='vendors' and building_id=p.building_id and organization_id=p.organization_id
    union all select i.id,i.label,case when member.kind='resident' and person.kind is distinct from 'resident' then concat('Unit ',member.unit_number,' · ',i.detail) else i.detail end,i.state,i.created_at
      from public.vilar_pilot_items i left join public.vilar_people member on member.user_id=i.author_id and member.lead_id=p.lead_id and member.status='active'
      where i.lead_id=p.lead_id and i.module=p_module and (person.kind is distinct from 'resident' or i.author_id=actor)
    order by created_at desc limit 200
  ) t;
  return result||jsonb_build_object('summary',summary,'unitNumbers',p.unit_numbers,'address',(select address from public.buildings where id=p.building_id),'active',true,'items',coalesce(items,'[]'::jsonb));
end;
$$;
revoke all on function public.vilar_pilot_workspace(text,text,text,text,uuid,text) from public,anon;
grant execute on function public.vilar_pilot_workspace(text,text,text,text,uuid,text) to authenticated;
notify pgrst,'reload schema';
