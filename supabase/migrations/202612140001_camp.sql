-- Only the server may read the aggregate. A separate counter invalidates public views.
create table public.camp_rooms(
 code text primary key check(code ~ '^[A-Z0-9]{4}$'),
 id uuid unique not null, owner_id uuid not null references auth.users(id),
 revision bigint not null default 1, body jsonb not null,
 check(body->>'code'=code and (body->>'id')::uuid=id and (body->>'ownerId')::uuid=owner_id)
);
create index camp_by_owner on public.camp_rooms(owner_id);
create table public.camp_ticks(room_id uuid primary key references public.camp_rooms(id) on delete cascade, version bigint not null);
create table public.camp_limits(bucket text primary key, period timestamptz not null,hits integer not null);
alter table public.camp_rooms enable row level security;
alter table public.camp_ticks enable row level security;
alter table public.camp_limits enable row level security;
revoke all on public.camp_rooms,public.camp_limits,public.camp_ticks from public,anon,authenticated;
grant all on public.camp_rooms,public.camp_limits,public.camp_ticks to service_role;
grant select on public.camp_ticks to authenticated;
create function public.camp_allowed(r uuid) returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.camp_rooms where id=r and (owner_id=auth.uid() or
 ((body->'members') ? (auth.uid()::text) and ((body->>'access')::boolean or (body->>'phase'<>'ended' and not (body->>'archived')::boolean)))))
$$;
revoke all on function public.camp_allowed(uuid) from public,anon;
grant execute on function public.camp_allowed(uuid) to authenticated;
create policy own_tick on public.camp_ticks for select to authenticated using (public.camp_allowed(room_id));
create function public.camp_notify() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='INSERT' or new.body->>'version' is distinct from old.body->>'version' then
 insert into public.camp_ticks values(new.id,(new.body->>'version')::bigint)
 on conflict(room_id) do update set version=excluded.version;
 end if;
 return new;
end $$;
create trigger camp_notify after insert or update on public.camp_rooms for each row execute function public.camp_notify();
alter publication supabase_realtime add table public.camp_ticks;
create function public.camp_limit(k text,maximum integer) returns boolean language plpgsql set search_path='' as $$
declare n integer;
begin
 insert into public.camp_limits values(k,date_trunc('minute',now()),1)
 on conflict(bucket) do update set hits=case when camp_limits.period=excluded.period then camp_limits.hits+1 else 1 end, period=excluded.period returning hits into n;
 return n<=maximum;
end $$;
revoke all on function public.camp_limit(text,integer) from public,anon,authenticated;
grant execute on function public.camp_limit(text,integer) to service_role;
