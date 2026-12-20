begin;
set local role authenticated;
do $$ begin
 if has_table_privilege(current_user,'public.camp_rooms','SELECT') or has_table_privilege(current_user,'public.camp_ticks','UPDATE') or exists(select from public.camp_ticks) then raise exception 'unexpected access'; end if;
end $$;
set local role anon;
do $$ begin
 if has_table_privilege(current_user,'public.camp_rooms','SELECT') or has_table_privilege(current_user,'public.camp_ticks','SELECT') or has_function_privilege(current_user,'public.camp_limit(text,integer)','EXECUTE') then raise exception 'anon access'; end if;
end $$;
-- No rows returned, even on a privilege regression. A zero-row success
-- would still violate the raw table denial contract.
do $$
begin
  begin
    perform body from public.camp_rooms limit 0;
    raise exception 'anon can read room bodies';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.camp_limit(null,0);
    raise exception 'anon can execute rate limiter';
  exception when insufficient_privilege then null;
  end;
end $$;
set local role authenticated;
do $$
begin
  begin
    perform body->'responses',body->'notes',body->'members' from public.camp_rooms limit 0;
    raise exception 'authenticated can project confidential fields';
  exception when insufficient_privilege then null;
  end;
  begin
    perform public.camp_limit(null,0);
    raise exception 'authenticated can execute rate limiter';
  exception when insufficient_privilege then null;
  end;
end $$;
rollback;
