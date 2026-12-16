begin;
set local role authenticated;
do $$ begin
 if has_table_privilege(current_user,'public.camp_rooms','SELECT') or has_table_privilege(current_user,'public.camp_ticks','UPDATE') or exists(select from public.camp_ticks) then raise exception 'unexpected access'; end if;
end $$;
set local role anon;
do $$ begin
 if has_table_privilege(current_user,'public.camp_rooms','SELECT') or has_table_privilege(current_user,'public.camp_ticks','SELECT') or has_function_privilege(current_user,'public.camp_limit(text,integer)','EXECUTE') then raise exception 'anon access'; end if;
end $$;
rollback;
