-- Sudah diterapkan di database (migrasi 20261213100405). Disimpan di sini agar repo lengkap.
alter table public.profiles add column active_deck smallint not null default 1 check (active_deck between 1 and 3);

create table public.decks (
  user_id uuid     not null references public.profiles (id) on delete cascade,
  slot    smallint not null check (slot between 1 and 3),
  name    text     not null default 'Deck' check (char_length(name) between 1 and 20),
  cards   text[]   not null default '{}'   check (cardinality(cards) <= 12),
  primary key (user_id, slot)
);
alter table public.decks enable row level security;
create policy "deck sendiri" on public.decks for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.decks from anon;
revoke insert, update, delete, truncate on public.decks from authenticated;

update public.cards set is_starter = (id not in ('noa', 'dagon'));

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare v_coins bigint; v_gems bigint;
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'username', ''))
  returning coins, gems into v_coins, v_gems;
  insert into public.wallet_log (user_id, kind, currency, amount)
  values (new.id, 'signup', 'coin', v_coins), (new.id, 'signup', 'gem', v_gems);
  insert into public.user_cards (user_id, card_id, qty)
  select new.id, c.id, 1 from public.cards c where c.is_starter;
  insert into public.decks (user_id, slot, name, cards)
  select new.id, 1, 'Deck 1', coalesce(array_agg(c.id order by c.cost, c.id), '{}')
  from public.cards c where c.is_starter;
  return new;
end;
$$;

insert into public.user_cards (user_id, card_id, qty)
select p.id, c.id, 1 from public.profiles p cross join public.cards c where c.is_starter
on conflict (user_id, card_id) do nothing;

insert into public.decks (user_id, slot, name, cards)
select p.id, 1, 'Deck 1', (select array_agg(id order by cost, id) from public.cards where is_starter)
from public.profiles p on conflict (user_id, slot) do nothing;

create function public.save_deck(p_slot int, p_name text, p_cards text[]) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_name text := btrim(coalesce(p_name, ''));
  v_cards text[] := coalesce(p_cards, '{}');
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if p_slot is null or p_slot not between 1 and 3 then raise exception 'invalid_slot'; end if;
  if char_length(v_name) not between 1 and 20 then raise exception 'invalid_name'; end if;
  if cardinality(v_cards) > 12 then raise exception 'deck_too_big'; end if;
  if (select count(distinct c) from unnest(v_cards) as c) <> cardinality(v_cards) then raise exception 'duplicate_card'; end if;
  if exists (select 1 from unnest(v_cards) as c
             where not exists (select 1 from public.user_cards uc where uc.user_id = v_uid and uc.card_id = c))
  then raise exception 'card_not_owned'; end if;
  insert into public.decks as d (user_id, slot, name, cards) values (v_uid, p_slot, v_name, v_cards)
  on conflict (user_id, slot) do update set name = excluded.name, cards = excluded.cards;
  return jsonb_build_object('slot', p_slot, 'name', v_name, 'cards', to_jsonb(v_cards));
end;
$$;

create function public.set_active_deck(p_slot int) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if not exists (select 1 from public.decks where user_id = v_uid and slot = p_slot and cardinality(cards) = 12)
  then raise exception 'deck_incomplete'; end if;
  update public.profiles set active_deck = p_slot where id = v_uid;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.save_deck(int, text, text[]) from public, anon, authenticated;
revoke execute on function public.set_active_deck(int) from public, anon, authenticated;
grant execute on function public.save_deck(int, text, text[]) to authenticated;
grant execute on function public.set_active_deck(int) to authenticated;
