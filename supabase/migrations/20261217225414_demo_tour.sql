-- One bounded tour summary per verified demo. Never store input, speech or contact data here.
alter table public.vilar_demo_leads add column tour jsonb not null default '{}'::jsonb;

-- Both a withdrawal and the existing retention job disable analytics.
create function public.vilar_clear_demo_tour() returns trigger language plpgsql
security invoker set search_path='' as $$
begin
  if new.analytics is not true then new.tour:='{}'::jsonb; end if;
  return new;
end $$;
revoke all on function public.vilar_clear_demo_tour() from public, anon, authenticated;
create trigger vilar_clear_demo_tour before insert or update of analytics,tour on public.vilar_demo_leads
for each row execute function public.vilar_clear_demo_tour();

create function public.vilar_demo_tour(p_hash text,p_event text,p_step integer,p_lang text)
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
  s public.vilar_demo_sessions;
  d public.vilar_demo_leads;
  t jsonb;
  now_at timestamptz:=clock_timestamp();
  topic text;
begin
  if p_event is null or p_event not in ('start','step','save','unsave','approve','requote','skip','finish','pilot')
     or p_step is null or p_step not between 1 and 7 or p_lang is null or p_lang not in ('en','fr')
     or (p_event='start' and p_step<>1) or (p_event in ('approve','requote') and p_step<>4)
     or (p_event in ('finish','pilot') and p_step<>7) then
    raise exception 'Invalid tour action' using errcode='22023';
  end if;
  select * into s from public.vilar_demo_sessions
    where digest=p_hash and scope='desk' and expires>now_at for update;
  if not found then return null; end if;
  select * into d from public.vilar_demo_leads where id=s.lead and expires>now_at for update;
  if not found then return null; end if;
  if d.analytics then
    t:=d.tour;
    topic:=p_step::text;
    if p_event='start' then
      t:= (t-'exited'-'decision') || jsonb_build_object(
        'started',coalesce(t->'started',to_jsonb(now_at)),'last_start',now_at,
        'state','started','step',1,'furthest',1);
    elsif t ? 'started' then
      if p_event='step' then
        t:=t||jsonb_build_object('step',p_step,'furthest',greatest((t->>'furthest')::int,p_step),'state','started');
      elsif p_event='save' then
        t:=jsonb_set(t,'{interests}',coalesce(t->'interests','{}')||jsonb_build_object(topic,true));
      elsif p_event='unsave' then
        t:=jsonb_set(t,'{interests}',coalesce(t->'interests','{}'::jsonb)-topic);
      elsif p_event in ('approve','requote') then
        t:=t||jsonb_build_object('decision',p_event);
      elsif p_event='skip' then
        t:=t||jsonb_build_object('state','skipped','exited',now_at,'step',p_step);
      elsif p_event='finish' and (t->>'furthest')::int=7 and t ? 'decision' then
        t:=t||jsonb_build_object('state','completed','completed',now_at,'step',7);
      elsif p_event='pilot' and t ? 'completed' then
        t:=t||jsonb_build_object('pilot_click',now_at);
      end if;
    end if;
    if t<>d.tour then
      update public.vilar_demo_leads set tour=t||jsonb_build_object('updated',now_at,'lang',p_lang)
        where id=d.id;
    end if;
  end if;
  return jsonb_build_object('expires',s.expires,'analytics',d.analytics,'mail',d.follow_state='waiting');
end $$;
revoke all on function public.vilar_demo_tour(text,text,integer,text) from public,anon,authenticated;
grant execute on function public.vilar_demo_tour(text,text,integer,text) to service_role;
