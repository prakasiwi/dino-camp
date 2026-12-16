-- Invalidate lobby reads on reactions, without advancing gameplay version.
-- The table contains no actor, payload, response or preparation fields.
create or replace function public.camp_notify() returns trigger language plpgsql set search_path='' as $$
begin
 if tg_op='INSERT' or new.body->>'version' is distinct from old.body->>'version'
 or (new.body->>'stage'='0' and new.body->>'reactionTick' is distinct from old.body->>'reactionTick') then
 insert into public.camp_ticks values(new.id,(new.body->>'version')::bigint)
 on conflict(room_id) do update set version=excluded.version;
 end if;
 return new;
end $$;
