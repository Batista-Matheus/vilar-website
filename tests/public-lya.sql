begin;
do $test$
declare bucket1 text:=repeat('b',64);
begin
  if has_function_privilege('anon','public.vilar_allow_public_lya(text)','execute')
    or has_function_privilege('authenticated','public.vilar_allow_public_lya(text)','execute')
    or not has_function_privilege('service_role','public.vilar_allow_public_lya(text)','execute')
    then raise exception 'wrong privileges'; end if;
  if public.vilar_allow_public_lya('plain IP') then raise exception 'invalid'; end if;
  for i in 1..12 loop
    if not public.vilar_allow_public_lya(bucket1) then raise exception 'early block'; end if;
  end loop;
  if public.vilar_allow_public_lya(bucket1) then raise exception 'missed IP cap'; end if;
  update public.vilar_public_lya_quota set resets=now()-interval '1 minute' where bucket=bucket1;
  if not public.vilar_allow_public_lya(bucket1) then raise exception 'reset'; end if;
  update public.vilar_public_lya_quota set calls=250 where bucket='total';
  if public.vilar_allow_public_lya(repeat('a',64)) then raise exception 'missed global cap'; end if;
end $test$;
select 'passed' as voice_quota;
rollback;
