-- One short, machine-checked verdict per invariant. NULL fails closed.
with clients(actor) as (values ('anon'::name), ('authenticated'::name)),
checks(label, passed) as (
  values
    ('rls', (select relrowsecurity from pg_class where oid='public.camp_masters'::regclass)),
    ('policies', not exists (
      select from pg_policies where schemaname='public' and tablename='camp_masters')),
    ('publication', not exists (
      select from pg_publication_tables where schemaname='public' and tablename='camp_masters')),
    ('trigger', exists (
      select from pg_trigger where tgrelid='public.camp_masters'::regclass
      and tgfoid='public.camp_rotate_sessions()'::regprocedure and tgenabled='O')),
    ('rpc', exists (
      select from pg_proc where oid='public.camp_is_master()'::regprocedure
      and prosecdef and 'search_path=""'=any(proconfig))),
    ('backend', has_column_privilege('service_role','public.camp_masters','active','UPDATE')
      and not has_column_privilege('service_role','public.camp_masters','sessions_after','UPDATE'))
  union all
  select actor::text,
    not has_any_column_privilege(actor,'public.camp_masters','SELECT,INSERT,UPDATE,REFERENCES')
    and not has_table_privilege(actor,'public.camp_masters','DELETE,TRUNCATE,TRIGGER')
    and not has_function_privilege(actor,'public.camp_rotate_sessions()','EXECUTE')
    and has_function_privilege(actor,'public.camp_is_master()','EXECUTE') = (actor='authenticated')
  from clients
)
select 'DCQ2_' || label || case when passed is true then '_PASS' else '_FAIL' end as verdict
from checks order by label;
