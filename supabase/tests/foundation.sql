-- Run on the verified project after migration in a session supporting transactions.
begin;
do $$
declare
  tbl text;
  actor text;
  bucket_name text := 'q1-' || gen_random_uuid()::text;
begin
  foreach tbl in array array['public.camp_rooms','public.camp_limits','public.camp_ticks'] loop
    if not (select relrowsecurity from pg_class where oid=tbl::regclass)
    then raise exception 'missing RLS %', tbl; end if;
    foreach actor in array array['anon','authenticated'] loop
      if has_table_privilege(actor,tbl,'INSERT,UPDATE,DELETE,TRUNCATE,REFERENCES,TRIGGER')
        or has_any_column_privilege(actor,tbl,'INSERT,UPDATE,REFERENCES')
        or has_any_column_privilege(actor,tbl,'SELECT') <>
         (actor='authenticated' and tbl='public.camp_ticks')
      then raise exception 'incorrect grants % %',actor,tbl; end if;
      if has_function_privilege(actor,'public.camp_limit(text,integer)','EXECUTE')
        or has_function_privilege(actor,'public.camp_notify()','EXECUTE')
        or has_function_privilege(actor,'public.camp_allowed(uuid)','EXECUTE') <> (actor='authenticated')
      then raise exception 'incorrect function privileges'; end if;
    end loop;
    if exists (select from pg_publication_tables where pubname='supabase_realtime' and
       schemaname='public' and tablename=split_part(tbl,'.',2)) <> (tbl='public.camp_ticks')
    then raise exception 'publication mismatch %',tbl; end if;
  end loop;
  if not exists(select from pg_policies where schemaname='public' and tablename='camp_ticks'
     and policyname='own_tick' and cmd='SELECT' and 'authenticated'=any(roles))
    or not exists(select from pg_trigger where tgrelid='public.camp_rooms'::regclass and
      tgfoid='public.camp_notify()'::regprocedure and tgenabled in ('O','A'))
    or not exists(select from pg_constraint where conrelid='public.camp_rooms'::regclass
       and conname='camp_room_identity_present' and convalidated)
  then raise exception 'foundation incomplete'; end if;
  if not exists (select from pg_index where indrelid='public.camp_rooms'::regclass
       and indexrelid='public.camp_by_owner'::regclass and indisvalid and indkey[0]=
         (select attnum from pg_attribute where attrelid='public.camp_rooms'::regclass and attname='owner_id'))
     or exists (
       select from (values ('camp_rooms','p','code'),('camp_rooms','u','id'),
                           ('camp_ticks','p','room_id'),('camp_limits','p','bucket')) v(tblname,kind,colname)
       where not exists (select from pg_constraint c join pg_attribute a
         on a.attrelid=c.conrelid and c.conkey=array[a.attnum]
         where c.conrelid=to_regclass('public.'||v.tblname) and c.contype::text=v.kind
         and a.attname=v.colname and c.convalidated))
     or not exists (select from pg_constraint where conrelid='public.camp_rooms'::regclass
        and confrelid='auth.users'::regclass and contype='f' and convalidated)
     or not exists (select from pg_constraint where conrelid='public.camp_ticks'::regclass
        and confrelid='public.camp_rooms'::regclass and contype='f' and confdeltype='c' and convalidated)
  then raise exception 'key or index mismatch'; end if;
  if (select count(*) from pg_policies where schemaname='public'
       and tablename in ('camp_rooms','camp_ticks','camp_limits')) <> 1
     or not exists (select from pg_policies where schemaname='public' and tablename='camp_ticks'
       and policyname='own_tick' and qual like '%camp_allowed(room_id)%')
     or exists (select from pg_proc p where p.oid in
       ('public.camp_allowed(uuid)'::regprocedure,'public.camp_notify()'::regprocedure,
        'public.camp_limit(text,integer)'::regprocedure)
       and (p.prosecdef <> (p.proname='camp_allowed') or
         not exists (select from unnest(p.proconfig) x where x in ('search_path=""','search_path='))))
     or not has_function_privilege('service_role','public.camp_limit(text,integer)','EXECUTE')
  then raise exception 'policy or function security mismatch'; end if;
  if exists(select from public.camp_limits where bucket=bucket_name)
    then raise exception 'unexpected bucket collision'; end if;
  perform set_config('camp.probe',bucket_name,true);
end $$;
set local role service_role;
do $$
begin
  -- Both calls share a statement timestamp. The inner subtransaction also
  -- removes the synthetic row before the enclosing transaction rolls back.
  begin
    if public.camp_limit(current_setting('camp.probe'),1) is not true then raise exception 'first call'; end if;
    if public.camp_limit(current_setting('camp.probe'),1) is not false then raise exception 'second call'; end if;
    raise exception using errcode='Q1001', message='undo synthetic probe';
  exception when sqlstate 'Q1001' then null;
  end;
  if exists (select from public.camp_limits where bucket=current_setting('camp.probe'))
    then raise exception 'probe rollback failed'; end if;
end $$;
rollback;

-- No test records should remain after the rollback.
select count(*) as room_count from public.camp_rooms;
