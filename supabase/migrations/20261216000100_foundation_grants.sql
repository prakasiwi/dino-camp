-- Additive hardening for the existing JSONB aggregate. No row rewrites.
-- Check existing rows before applying. Missing JSON fields can pass a nullable CHECK.
alter table public.camp_rooms add constraint camp_room_identity_present check (
  revision > 0 and jsonb_typeof(body) = 'object'
  and body ?& array['code','id','ownerId','members','version']
  and jsonb_typeof(body->'code') = 'string'
  and jsonb_typeof(body->'id') = 'string'
  and jsonb_typeof(body->'ownerId') = 'string'
  and jsonb_typeof(body->'members') = 'object'
  and jsonb_typeof(body->'version') = 'number'
  and (body->>'version') ~ '^[1-9][0-9]*$'
);

alter table public.camp_rooms enable row level security;
alter table public.camp_ticks enable row level security;
alter table public.camp_limits enable row level security;
grant usage on schema public to authenticated, service_role;
revoke all on table public.camp_rooms, public.camp_ticks, public.camp_limits
  from public, anon, authenticated, service_role;
grant select, insert, update, delete on public.camp_rooms to service_role;
grant select, insert, update on public.camp_ticks, public.camp_limits to service_role;
grant select on public.camp_ticks to authenticated;

-- Never callable directly by clients. Trigger writes with the invoking server role.
revoke all on function public.camp_notify() from public, anon, authenticated, service_role;
revoke all on function public.camp_allowed(uuid) from public, anon, authenticated, service_role;
grant execute on function public.camp_allowed(uuid) to authenticated;

create or replace function public.camp_limit(k text, maximum integer)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  n integer;
  window_start timestamptz := date_trunc('minute', statement_timestamp());
begin
  if k is null or length(btrim(k)) not between 1 and 128
     or maximum is null or maximum not between 1 and 300 then
    raise exception 'Invalid rate limit parameters' using errcode = '22023';
  end if;
  insert into public.camp_limits as limits(bucket, period, hits)
  values (k, window_start, 1)
  on conflict (bucket) do update
    set hits = case when limits.period >= excluded.period
                    then least(limits.hits, 300) + 1 else 1 end,
        period = greatest(limits.period, excluded.period)
  returning hits into n;
  return n <= maximum;
end $$;
revoke all on function public.camp_limit(text,integer) from public, anon, authenticated, service_role;
grant execute on function public.camp_limit(text,integer) to service_role;
