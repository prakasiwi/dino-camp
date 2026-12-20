-- Read only. Any error, pre-existing Q.2 object or nonzero count needs review.
select id, is_anonymous, email_confirmed_at, deleted_at, banned_until from auth.users limit 0;
select id, user_id, created_at, not_after from auth.sessions limit 0;
select to_regclass('public.camp_masters') as previous_role_table,
       to_regprocedure('public.camp_is_master()') as previous_role_check,
       to_regprocedure('public.camp_rotate_sessions()') as previous_trigger_fn,
       (select count(*) from public.camp_rooms) as existing_rooms,
       (select count(*) from auth.users) as existing_auth_users,
       (select count(*) from auth.users where raw_app_meta_data->>'camp_master'='true') as legacy_roles;
