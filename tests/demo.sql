-- Run in a rollback-only transaction with the service role on a clean schema.
do $$
declare mail text:=gen_random_uuid()::text||'@example.invalid'; id1 uuid; n int; result jsonb; t text:=gen_random_uuid()::text;
begin
 if not public.vilar_demo_request(t,t,mail,'{"name":"Demo QA","company":"Example","units":100,"lang":"en","plan":"Lya Pro"}') then raise exception 'cannot register'; end if;
 if public.vilar_demo_request(t,t,mail,'{}') then raise exception 'throttle'; end if;
 if public.vilar_demo_verify(t,t||'w',t||'d','consent',true) is null then raise exception 'verification'; end if;
 if public.vilar_demo_verify(t,t||'w',t||'d','consent',true) is not null then raise exception 'replay'; end if;
 if public.vilar_demo_session(t||'d','web','check',null,null,null) is not null then raise exception 'scope'; end if;
 perform public.vilar_demo_session(t||'d','desk','active','Work orders','Resident',null);
 perform public.vilar_demo_session(t||'w','web','pricing',null,null,null);
 select id into strict id1 from public.vilar_demo_leads where email=mail and sessions=1 and tools->>'Work orders'='1' and pricing_at is not null;
 if exists(select from public.vilar_demo_claim() where demo_id=id1) then raise exception 'too early'; end if;
 update public.vilar_demo_leads set expires=now()-interval '1 second' where id=id1;
 if public.vilar_demo_session(t||'d','desk','check',null,null,null) is not null then raise exception 'expired'; end if;
 if not exists(select from public.vilar_demo_claim() where demo_id=id1) then raise exception 'missing'; end if;
 if exists(select from public.vilar_demo_claim() where demo_id=id1) then raise exception 'duplicate'; end if;
 update public.vilar_demo_leads set follow_state='waiting',unsubscribed_at=now() where id=id1;
 if exists(select from public.vilar_demo_claim() where demo_id=id1) then raise exception 'opt out'; end if;
 if public.vilar_demo_session(t||'w','web','logout',null,null,null) is not null then raise exception 'expired logout'; end if;
 update public.vilar_demo_links set issued=now()-interval '2 minutes' where email=mail;
 if not public.vilar_demo_request(t||'2',t,mail,'{"name":"Demo QA","company":"Example","units":100,"lang":"en"}') then raise exception 'renewal'; end if;
 if public.vilar_demo_verify(t||'2',t||'w2',t||'d2','consent',false) is null then raise exception 'renewal verification'; end if;
 if (select count(*) from public.pilot_requests where email=mail)<>1 then raise exception 'duplicate CRM inquiry'; end if;
 if exists(select from public.vilar_demo_leads where id=id1 and (expires<=now() or follow_state='waiting')) then raise exception 'revived unsubscribe'; end if;
 perform public.vilar_demo_session(t||'d2','desk','active','Turnovers','Vendor',null);
 if exists(select from public.vilar_demo_leads where id=id1 and tools?'Turnovers') then raise exception 'non-consenting usage'; end if;
 perform public.vilar_demo_session(t||'d2','desk','logout',null,null,null);
 if public.vilar_demo_session(t||'w2','web','check',null,null,null) is not null then raise exception 'logout'; end if;
 update public.pilot_requests set status='contacted' where email=mail;
 update public.vilar_demo_leads set expires=now()-interval '1 hour',unsubscribed_at=null,follow_state='waiting' where id=id1;
 if exists(select from public.vilar_demo_claim() where demo_id=id1) then raise exception 'already contacted'; end if;
 update public.pilot_requests set status='new' where email=mail;
 update public.vilar_demo_leads set follow_state='waiting',consent_at=null where id=id1;
 if exists(select from public.vilar_demo_claim() where demo_id=id1) then raise exception 'consent required'; end if;
 if has_table_privilege('anon','public.vilar_demo_leads','SELECT') or has_function_privilege('authenticated','public.vilar_demo_claim()','execute') then raise exception 'public access'; end if;
end $$;
select true as gates_ok, true as crm_ok, true as followup_ok;
