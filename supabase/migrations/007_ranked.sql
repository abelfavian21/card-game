-- Ranked: 7 kubus = 1 rank, 10 rank = 1 tier, kubus tidak turun melewati batas tier
alter table public.profiles add column rank_cubes int not null default 0 check (rank_cubes >= 0);

create table public.ranked_matches (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  result      text check (result in ('win', 'loss', 'tie', 'abandon')),
  delta       int,
  created_at  timestamptz not null default now()
);
create index ranked_matches_user on public.ranked_matches (user_id) where result is null;
alter table public.ranked_matches enable row level security;
create policy "match sendiri" on public.ranked_matches for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.ranked_matches from anon;
revoke insert, update, delete, truncate on public.ranked_matches from authenticated;

create function public.apply_cubes(p_uid uuid, p_delta int) returns int
language sql security definer set search_path = '' as $$
  update public.profiles
  set rank_cubes = least(693, greatest((rank_cubes / 70) * 70, rank_cubes + p_delta))
  where id = p_uid returning rank_cubes;
$$;

create function public.start_ranked() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_cubes int; v_id uuid; v_left int;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  select rank_cubes into v_cubes from public.profiles where id = v_uid for update;
  -- pertandingan yang ditinggal dihitung kalah 2 kubus
  update public.ranked_matches set result = 'abandon', delta = -2 where user_id = v_uid and result is null;
  get diagnostics v_left = row_count;
  if v_left > 0 then v_cubes := public.apply_cubes(v_uid, -2); end if;
  insert into public.ranked_matches (user_id) values (v_uid) returning id into v_id;
  return jsonb_build_object('match_id', v_id, 'cubes', v_cubes, 'abandoned', v_left > 0);
end;
$$;

create function public.finish_ranked(p_match uuid, p_result text, p_stake int) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_before int; v_after int; v_delta int;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if p_result not in ('win', 'loss', 'tie') or p_stake not in (1, 2, 4, 8) or p_result is null or p_stake is null
  then raise exception 'invalid_result'; end if;
  select rank_cubes into v_before from public.profiles where id = v_uid for update;
  v_delta := case p_result when 'win' then p_stake when 'loss' then -p_stake else 0 end;
  update public.ranked_matches set result = p_result, delta = v_delta
  where id = p_match and user_id = v_uid and result is null;
  if not found then raise exception 'match_closed'; end if;
  v_after := public.apply_cubes(v_uid, v_delta);
  return jsonb_build_object('before', v_before, 'cubes', v_after);
end;
$$;

revoke execute on function public.apply_cubes(uuid, int) from public, anon, authenticated;
revoke execute on function public.start_ranked() from public, anon, authenticated;
revoke execute on function public.finish_ranked(uuid, text, int) from public, anon, authenticated;
grant execute on function public.start_ranked() to authenticated;
grant execute on function public.finish_ranked(uuid, text, int) to authenticated;
