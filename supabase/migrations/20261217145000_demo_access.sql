-- Isolated from auth.users, resident and pilot entitlements. Only the website server can use these objects.
create table public.vilar_demo_links (
  digest text primary key, client_digest text not null, email text not null, profile jsonb not null,
  issued timestamptz not null default now(), used timestamptz
);
create index vilar_demo_link_time on public.vilar_demo_links (issued);
create index vilar_demo_link_email on public.vilar_demo_links(email,issued);
create table public.vilar_demo_leads (
  id uuid primary key default gen_random_uuid(), email text not null unique,
  inquiry uuid not null references public.pilot_requests(id) on delete cascade,
  job_title text, phone text, plan text, lang text not null,
  verified timestamptz not null default now(), expires timestamptz not null,
  consent_at timestamptz, consent_text text, unsubscribed_at timestamptz, analytics boolean not null default false,
  follow_state text not null default 'off' check(follow_state in ('off','waiting','sending','sent','failed','stopped','skipped')),
  claimed timestamptz, attempts int not null default 0, sent timestamptz, provider_id text,
  sessions int not null default 0, last_seen timestamptz, seconds bigint not null default 0,
  tools jsonb not null default '{}', roles jsonb not null default '{}', pricing_at timestamptz
);
create index vilar_demo_due on public.vilar_demo_leads (expires) where follow_state in ('waiting','sending');
create table public.vilar_demo_sessions (
  digest text primary key, lead uuid not null references public.vilar_demo_leads(id) on delete cascade,
  scope text not null check(scope in ('web','desk')), expires timestamptz not null,
  last_seen timestamptz, last_tool text, last_role text
);
alter table public.vilar_demo_links enable row level security;
alter table public.vilar_demo_leads enable row level security;
alter table public.vilar_demo_sessions enable row level security;
revoke all on public.vilar_demo_links,public.vilar_demo_leads,public.vilar_demo_sessions from public,anon,authenticated;
grant select,insert,update,delete on public.vilar_demo_links,public.vilar_demo_leads,public.vilar_demo_sessions to service_role;

create function public.vilar_demo_request(p_hash text,p_ip text,p_email text,p_profile jsonb)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
  perform pg_advisory_xact_lock(3201801,hashtext(p_ip));
  perform pg_advisory_xact_lock(3201802,hashtext(p_email));
  delete from public.vilar_demo_links where issued<now()-interval '24 hours';
  if exists(select from public.vilar_demo_links where email=p_email and issued>now()-interval '90 seconds')
     or (select count(*) from public.vilar_demo_links where email=p_email)>=5
     or (select count(*) from public.vilar_demo_links where client_digest=p_ip and issued>now()-interval '1 hour')>=15
  then return false; end if;
  insert into public.vilar_demo_links(digest,client_digest,email,profile) values(p_hash,p_ip,p_email,p_profile);
  return true;
end $$;

-- Link is consumed only on a user-initiated POST. Renewals do not create another CRM record or restart follow-up.
create function public.vilar_demo_verify(p_hash text,p_web text,p_desk text,p_consent text,p_stats boolean)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare r public.vilar_demo_links; d public.vilar_demo_leads; a jsonb; lid uuid; duration interval:=interval '168 hours';
begin
  update public.vilar_demo_links set used=now() where digest=p_hash and used is null and issued>now()-interval '30 minutes' returning * into r;
  if not found then return null; end if;
  a:=r.profile;
  perform pg_advisory_xact_lock(3201802,hashtext(r.email));
  select * into d from public.vilar_demo_leads where email=r.email for update;
  if not found then
    select id into lid from public.pilot_requests where lower(email)=r.email order by created_at desc limit 1;
    if lid is null then
      insert into public.pilot_requests(name,email,company,units,source,notes)
      values(a->>'name',r.email,a->>'company',(a->>'units')::int,'demo',
        'Verified demo · '||coalesce(a->>'plan','Undecided')||coalesce(' · '||nullif(a->>'title',''),'')||coalesce(' · '||nullif(a->>'phone',''),'')) returning id into lid;
    end if;
    insert into public.vilar_demo_leads(email,inquiry,job_title,phone,plan,lang,expires,consent_at,consent_text,analytics,follow_state)
      values(r.email,lid,a->>'title',a->>'phone',a->>'plan',a->>'lang',now()+duration,
             case when p_consent is not null then now() end,p_consent,p_stats,
             case when p_consent is not null then 'waiting' else 'off' end) returning * into d;
  else
    update public.vilar_demo_leads set expires=case when expires<=now() then now()+duration else expires end,
      analytics=p_stats,plan=coalesce(a->>'plan',plan),phone=coalesce(nullif(a->>'phone',''),phone),job_title=coalesce(nullif(a->>'title',''),job_title),
      follow_state=case when follow_state='waiting' and p_consent is null then 'off'
        when follow_state='off' and p_consent is not null and unsubscribed_at is null then 'waiting' else follow_state end,
      consent_at=case when p_consent is not null and follow_state in ('waiting','off') and unsubscribed_at is null then now() else consent_at end,
      consent_text=case when p_consent is not null and follow_state in ('waiting','off') and unsubscribed_at is null then p_consent else consent_text end
      where id=d.id returning * into d;
  end if;
  if not p_stats then
    update public.vilar_demo_leads set tools='{}',roles='{}',seconds=0,sessions=0,last_seen=null,pricing_at=null where id=d.id;
  end if;
  delete from public.vilar_demo_links where email=r.email and digest<>p_hash and issued<=r.issued;
  delete from public.vilar_demo_sessions where expires<=now();
  insert into public.vilar_demo_sessions(digest,lead,scope,expires)
    values(p_web,d.id,'web',d.expires),(p_desk,d.id,'desk',d.expires);
  return jsonb_build_object('expires',d.expires,'analytics',d.analytics);
end $$;

create function public.vilar_demo_session(p_hash text,p_scope text,p_action text,p_tool text,p_role text,p_new text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare s public.vilar_demo_sessions; d public.vilar_demo_leads; delta int; fresh boolean;
begin
  select * into s from public.vilar_demo_sessions where digest=p_hash and scope=p_scope and expires>now() for update;
  if not found then return null; end if;
  select * into d from public.vilar_demo_leads where id=s.lead and expires>now() for update;
  if not found then return null; end if;
  if p_action='launch' and p_scope='web' then
    insert into public.vilar_demo_sessions(digest,lead,scope,expires) values(p_new,d.id,'desk',s.expires);
  elsif p_action='pricing' and p_scope='web' and d.analytics then
    update public.vilar_demo_leads set pricing_at=now() where id=s.lead;
  elsif p_action='stop_mail' then
    update public.vilar_demo_leads set follow_state='stopped',unsubscribed_at=now() where id=s.lead;
    d.follow_state:='stopped';
  elsif p_action='stop_stats' then
    update public.vilar_demo_leads set analytics=false, tools='{}',roles='{}',seconds=0,sessions=0,last_seen=null,pricing_at=null where id=s.lead;
    d.analytics:=false;
  elsif p_action='logout' then
    delete from public.vilar_demo_sessions where lead=s.lead;
    return jsonb_build_object('ok',true);
  elsif p_action='active' and p_scope='desk' and d.analytics then
    fresh:=d.last_seen is null or now()-d.last_seen>interval '30 minutes';
    if fresh then perform public.vilar_admin_count('demo_session'); end if;
    delta:=case when s.last_seen is null or d.last_seen is null or now()-s.last_seen>interval '65 seconds' then 0
      else greatest(0,least(35,floor(extract(epoch from now()-greatest(d.last_seen,s.last_seen)))::int)) end;
    update public.vilar_demo_sessions set last_seen=now(),last_tool=p_tool,last_role=p_role where digest=p_hash;
    update public.vilar_demo_leads set last_seen=now(), seconds=seconds+delta,sessions=sessions+fresh::int,
      tools=case when p_tool is not null and (fresh or s.last_tool is distinct from p_tool) then
        jsonb_set(tools,array[p_tool],to_jsonb(coalesce((tools->>p_tool)::int,0)+1)) else tools end,
      roles=case when p_role is not null and (fresh or s.last_role is distinct from p_role) then
        jsonb_set(roles,array[p_role],to_jsonb(coalesce((roles->>p_role)::int,0)+1)) else roles end
      where id=s.lead;
  end if;
  return jsonb_build_object('expires',s.expires,'analytics',d.analytics,'mail',d.follow_state='waiting');
end $$;

-- The contact preference survives new access links. Never mail closed, contacted, pilot or converted leads.
create function public.vilar_demo_claim()
returns table(demo_id uuid, recipient text, language_code text, try_number integer)
language plpgsql security invoker set search_path='' as $$
declare d public.vilar_demo_leads;
begin
  delete from public.vilar_demo_links where issued<now()-interval '24 hours';
  delete from public.vilar_demo_sessions where expires<=now();
  update public.vilar_demo_leads set analytics=false,tools='{}',roles='{}',seconds=0,sessions=0,last_seen=null,pricing_at=null
    where expires<now()-interval '90 days' and (analytics or last_seen is not null or pricing_at is not null);
  update public.vilar_demo_leads set follow_state='failed' where follow_state='sending' and claimed<now()-interval '20 hours';
  -- Outbound retries occur in the same run under the same provider idempotency key.
  for d in select * from public.vilar_demo_leads where
    follow_state='waiting'
    and expires<=now() order by expires limit 15 for update skip locked
  loop
    if d.consent_at is null or d.unsubscribed_at is not null or d.expires<now()-interval '48 hours' or exists(
      select from public.pilot_requests p left join public.vilar_admin_records r on r.id='in-'||p.id::text
      left join public.vilar_admin_pilots g on g.lead_id='in-'||p.id::text
      where lower(p.email)=d.email and (p.source<>'demo' or p.status<>'new' or g.lead_id is not null or coalesce(r.body->>'stage','New')<>'New'))
      or exists(select from public.vilar_admin_records r where r.kind='lead' and lower(r.body->>'email')=d.email and r.body->>'stage'<>'New')
    then
      update public.vilar_demo_leads set follow_state='skipped' where id=d.id;
    else
      update public.vilar_demo_leads set follow_state='sending',claimed=now(),attempts=attempts+1 where id=d.id;
      return query select d.id,d.email,d.lang,d.attempts+1;
    end if;
  end loop;
end $$;
revoke all on function public.vilar_demo_request(text,text,text,jsonb),public.vilar_demo_verify(text,text,text,text,boolean),public.vilar_demo_session(text,text,text,text,text,text),public.vilar_demo_claim() from public,anon,authenticated;
grant execute on function public.vilar_demo_request(text,text,text,jsonb),public.vilar_demo_verify(text,text,text,text,boolean),public.vilar_demo_session(text,text,text,text,text,text),public.vilar_demo_claim() to service_role;
notify pgrst,'reload schema';
