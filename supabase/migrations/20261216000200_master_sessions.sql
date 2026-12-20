-- No backfill. Only provisioned, confirmed email users with fresh sessions qualify.
create table public.camp_masters (
  user_id uuid primary key references auth.users(id) on delete restrict,
  active boolean not null default false,
  sessions_after timestamptz not null default clock_timestamp()
);
alter table public.camp_masters enable row level security;
revoke all on public.camp_masters from public, anon, authenticated, service_role;
grant select, insert (user_id, active), update (active) on public.camp_masters to service_role;

create function public.camp_rotate_sessions() returns trigger
language plpgsql security invoker set search_path='' as $$
begin
  new.sessions_after := clock_timestamp();
  return new;
end $$;
revoke all on function public.camp_rotate_sessions() from public, anon, authenticated, service_role;
create trigger camp_rotate before update of active on public.camp_masters
for each row execute function public.camp_rotate_sessions();

-- Definer functions expose only caller-specific booleans, never Auth rows.
create function public.camp_is_master() returns boolean
language sql stable security definer set search_path='' as $$
  select exists (
    select 1 from public.camp_masters m
    join auth.users u on u.id=m.user_id
    join auth.sessions s on s.user_id=m.user_id
    where m.user_id=auth.uid() and m.active and u.is_anonymous is false
      and u.email_confirmed_at is not null and u.deleted_at is null
      and (u.banned_until is null or u.banned_until <= now())
      and s.id=(auth.jwt()->>'session_id')::uuid and s.created_at > m.sessions_after
      and (s.not_after is null or s.not_after > now())
  )
$$;
revoke all on function public.camp_is_master() from public, anon, authenticated, service_role;
grant execute on function public.camp_is_master() to authenticated;

create or replace function public.camp_allowed(r uuid) returns boolean
language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.camp_rooms where id=r and (
   (owner_id=auth.uid() and public.camp_is_master()) or
   (auth.jwt()->>'is_anonymous'='true' and (body->'members') ? (auth.uid()::text)
    and ((body->>'access')::boolean or (body->>'phase'<>'ended' and not (body->>'archived')::boolean)))))
$$;
revoke all on function public.camp_allowed(uuid) from public, anon, authenticated, service_role;
grant execute on function public.camp_allowed(uuid) to authenticated;
