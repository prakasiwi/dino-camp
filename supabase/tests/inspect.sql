-- Read-only catalog inspection. No room bodies, owner IDs or response content.
select jsonb_build_object(
 'postgres', current_setting('server_version'),
 'schemas', (select jsonb_agg(nspname) from pg_namespace where nspname !~ '^pg_'),
 'extensions', (select jsonb_agg(extname) from pg_extension),
 'application_relations', (select jsonb_agg(jsonb_build_object(
    'name', c.oid::regclass::text, 'kind', c.relkind, 'owner',pg_get_userbyid(c.relowner),
    'rls', c.relrowsecurity, 'estimated_rows', c.reltuples))
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where n.nspname in ('public','private') and c.relkind in ('r','p','m','v','f')),
 'functions', (select jsonb_agg(jsonb_build_object(
    'function',p.oid::regprocedure::text,'owner',pg_get_userbyid(p.proowner),
    'definer',p.prosecdef,'acl',p.proacl, 'fixed_path',p.proconfig is not null))
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname in ('public','private')),
 'columns', (select jsonb_agg(jsonb_build_array(table_name,column_name,data_type,is_nullable))
    from information_schema.columns where table_schema='public' and table_name in ('camp_rooms','camp_limits','camp_ticks')),
 'constraints', (select jsonb_agg(jsonb_build_array(conrelid::regclass::text,conname,contype,convalidated))
    from pg_constraint where connamespace='public'::regnamespace),
 'triggers', (select jsonb_agg(jsonb_build_array(tgrelid::regclass::text,tgname,tgenabled))
    from pg_trigger where not tgisinternal and tgrelid in (select oid from pg_class where relnamespace='public'::regnamespace)),
 'indexes', (select jsonb_agg(indexname) from pg_indexes where schemaname='public'),
 'grants', (select jsonb_agg(jsonb_build_array(table_name,grantee,privilege_type))
    from information_schema.table_privileges where table_schema='public'),
 'policies', (select jsonb_agg(jsonb_build_array(tablename,policyname,roles,cmd)) from pg_policies where schemaname='public'),
 'realtime_exists', exists(select from pg_publication where pubname='supabase_realtime'),
 'realtime', (select jsonb_agg(tablename) from pg_publication_tables where pubname='supabase_realtime'),
 'auth_user_count', (select count(*) from auth.users),
 'history_table', to_regclass('supabase_migrations.schema_migrations')
) as foundation;
