-- Sudah diterapkan ke database (nama migrasi: favorite_cards).
alter table public.profiles add column fav_cards text[] not null default '{}';
create function public.set_favorites(p_cards text[])
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if p_cards is null or cardinality(p_cards) > 6
     or cardinality(p_cards) <> (select count(distinct c) from unnest(p_cards) c)
  then raise exception 'invalid_favorites'; end if;
  if exists (select 1 from unnest(p_cards) c where not exists
    (select 1 from public.user_cards u where u.user_id = auth.uid() and u.card_id = c and u.qty > 0))
  then raise exception 'card_not_owned'; end if;
  update public.profiles set fav_cards = p_cards where id = auth.uid();
end; $$;
revoke execute on function public.set_favorites(text[]) from public, anon, authenticated;
grant execute on function public.set_favorites(text[]) to authenticated;
