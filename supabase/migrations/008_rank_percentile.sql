-- Sudah diterapkan di database. Persentase pemain lain yang kubusnya di bawahmu.
create function public.rank_percentile() returns numeric
language sql stable security definer set search_path = '' as $$
  select round(100.0 * count(*) filter (where p.rank_cubes < me.rank_cubes) / nullif(count(*) - 1, 0), 1)
  from public.profiles p, (select rank_cubes from public.profiles where id = auth.uid()) me
  group by me.rank_cubes;
$$;
revoke execute on function public.rank_percentile() from public, anon, authenticated;
grant execute on function public.rank_percentile() to authenticated;
