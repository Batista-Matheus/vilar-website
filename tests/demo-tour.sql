-- Roll back all synthetic records. No emails or network requests.
begin;
do $test$
declare
  a uuid:=gen_random_uuid(); l uuid:=gen_random_uuid();
  ticket text:=replace(gen_random_uuid()::text,'-','')||replace(gen_random_uuid()::text,'-','');
  other_ticket text:=reverse(ticket); rec jsonb;
begin
  if has_function_privilege('anon','public.vilar_demo_tour(text,text,integer,text)','execute')
    or has_function_privilege('authenticated','public.vilar_demo_tour(text,text,integer,text)','execute')
    or not has_function_privilege('service_role','public.vilar_demo_tour(text,text,integer,text)','execute')
    then raise exception 'incorrect permissions'; end if;
  insert into public.pilot_requests(id,name,email,company,units,source) values(a,'Test',l||'@example.invalid','Tour fixture',100,'demo');
  insert into public.vilar_demo_leads(id,email,inquiry,lang,expires) values(l,l||'@example.invalid',a,'en',now()+interval '1 hour');
  insert into public.vilar_demo_sessions(digest,lead,scope,expires) values
    (ticket,l,'desk',now()+interval '1 hour'),(other_ticket,l,'web',now()+interval '1 hour');
  perform public.vilar_demo_tour(ticket,'start',1,'fr');
  if (select tour from public.vilar_demo_leads where id=l)<>'{}' then raise exception 'consent'; end if;
  update public.vilar_demo_leads set analytics=true where id=l;
  if public.vilar_demo_tour(other_ticket,'start',1,'en') is not null then raise exception 'wrong audience'; end if;
  perform public.vilar_demo_tour(ticket,'start',1,'fr');
  perform public.vilar_demo_tour(ticket,'step',3,'fr');
  perform public.vilar_demo_tour(ticket,'save',3,'fr');
  perform public.vilar_demo_tour(ticket,'save',3,'fr');
  perform public.vilar_demo_tour(ticket,'skip',3,'fr');
  select tour into rec from public.vilar_demo_leads where id=l;
  if rec->>'state' is distinct from 'skipped' or rec->'interests' is distinct from '{"3":true}'::jsonb then raise exception 'interests'; end if;
  perform public.vilar_demo_tour(ticket,'start',1,'fr');
  perform public.vilar_demo_tour(ticket,'unsave',3,'fr');
  perform public.vilar_demo_tour(ticket,'step',4,'fr');
  perform public.vilar_demo_tour(ticket,'requote',4,'fr');
  perform public.vilar_demo_tour(ticket,'step',7,'fr');
  perform public.vilar_demo_tour(ticket,'finish',7,'fr');
  perform public.vilar_demo_tour(ticket,'pilot',7,'fr');
  select tour into rec from public.vilar_demo_leads where id=l;
  if rec->>'state' is distinct from 'completed' or rec->>'decision' is distinct from 'requote'
    or not rec ? 'pilot_click' or rec->'interests' is distinct from '{}'::jsonb then raise exception 'completion'; end if;
  perform public.vilar_demo_session(ticket,'desk','stop_stats',null,null,null);
  if (select tour from public.vilar_demo_leads where id=l)<>'{}' then raise exception 'withdrawal'; end if;
  update public.vilar_demo_sessions set expires=now()-interval '2 minutes' where digest=ticket;
  if public.vilar_demo_tour(ticket,'start',1,'fr') is not null then raise exception 'expired'; end if;
end $test$;
select 'passed' as tour_tests;
rollback;
