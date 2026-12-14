-- =====================================================================
-- Card game: akun, mata uang (coin & gem), katalog kartu, inventori, gacha, shop
--
-- Prinsip: browser TIDAK boleh mengubah saldo atau inventori secara langsung.
-- Semua perubahan lewat fungsi (RPC) di bawah yang berjalan di server.
-- Perilaku kartu (onReveal, animasi) tetap di kode game (src/game/cards.js);
-- tabel `cards` hanya menyimpan data yang harus dipercaya server:
-- rarity, peluang gacha, dan harga.
-- =====================================================================

-- ---------- Tabel ----------

create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  username   text not null check (username ~ '^[A-Za-z0-9_]{3,16}$'),
  coins      bigint not null default 1000 check (coins >= 0),
  gems       bigint not null default 300  check (gems  >= 0),
  created_at timestamptz not null default now()
);
create unique index profiles_username_lower_idx on public.profiles (lower(username));

create table public.cards (
  id           text primary key,                 -- sama dengan id di src/game/cards.js
  name         text not null,
  cost         int  not null check (cost >= 0),
  power        int  not null check (power >= 0),
  rarity       text not null check (rarity in ('common', 'rare', 'epic', 'legendary')),
  gacha_weight int  not null default 0 check (gacha_weight >= 0), -- 0 = tidak ada di gacha
  coin_price   int  check (coin_price > 0),                        -- null = tidak dijual dengan coin
  gem_price    int  check (gem_price  > 0),                        -- null = tidak dijual dengan gem
  is_starter   boolean not null default false                      -- diberikan ke akun baru (2 salinan)
);

create table public.user_cards (
  user_id uuid not null references public.profiles (id) on delete cascade,
  card_id text not null references public.cards (id) on delete cascade,
  qty     int  not null default 1 check (qty > 0),
  primary key (user_id, card_id)
);
create index user_cards_card_id_idx on public.user_cards (card_id);

-- Catatan setiap perubahan saldo (negatif = keluar). Untuk audit & debugging.
create table public.wallet_log (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  kind       text not null check (kind in ('signup', 'gacha', 'shop', 'reward')),
  currency   text not null check (currency in ('coin', 'gem')),
  amount     bigint not null,
  card_id    text references public.cards (id) on delete set null,
  created_at timestamptz not null default now()
);
create index wallet_log_user_idx on public.wallet_log (user_id, created_at desc);
create index wallet_log_card_idx on public.wallet_log (card_id);

-- ---------- Row Level Security ----------
-- Pemain hanya boleh MEMBACA datanya sendiri. Tidak ada policy insert/update/delete,
-- jadi semua penulisan dari browser ditolak; hanya fungsi SECURITY DEFINER yang bisa menulis.

alter table public.profiles   enable row level security;
alter table public.cards      enable row level security;
alter table public.user_cards enable row level security;
alter table public.wallet_log enable row level security;

create policy "profil sendiri" on public.profiles
  for select to authenticated using (id = (select auth.uid()));

create policy "katalog kartu terbuka untuk pemain login" on public.cards
  for select to authenticated using (true);

create policy "inventori sendiri" on public.user_cards
  for select to authenticated using (user_id = (select auth.uid()));

create policy "log saldo sendiri" on public.wallet_log
  for select to authenticated using (user_id = (select auth.uid()));

-- Lapisan tambahan: cabut hak tulis langsung (RLS sudah menolak, ini sabuk pengaman)
revoke all on public.profiles, public.cards, public.user_cards, public.wallet_log from anon;
revoke insert, update, delete, truncate on
  public.profiles, public.cards, public.user_cards, public.wallet_log from authenticated;

-- ---------- Akun baru: profil + saldo awal + kartu starter ----------

create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_coins bigint;
  v_gems  bigint;
begin
  insert into public.profiles (id, username)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'username', ''))
  returning coins, gems into v_coins, v_gems;

  insert into public.wallet_log (user_id, kind, currency, amount)
  values (new.id, 'signup', 'coin', v_coins), (new.id, 'signup', 'gem', v_gems);

  insert into public.user_cards (user_id, card_id, qty)
  select new.id, c.id, 2 from public.cards c where c.is_starter;

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Dipakai form register untuk memberi pesan yang jelas sebelum daftar
create function public.username_available(p_username text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select not exists (select 1 from public.profiles where lower(username) = lower(p_username));
$$;

-- ---------- Gacha ----------

-- Menarik satu kartu acak berdasarkan gacha_weight. Hanya dipanggil dari pull_gacha.
create function public.roll_card(p_min_rare boolean)
returns text
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_total bigint;
  v_roll  bigint;
  v_acc   bigint := 0;
  r       record;
begin
  select coalesce(sum(gacha_weight), 0) into v_total
  from public.cards
  where gacha_weight > 0 and (not p_min_rare or rarity <> 'common');

  if v_total = 0 then
    raise exception 'empty_pool';
  end if;

  v_roll := floor(random() * v_total)::bigint; -- 0 .. v_total-1

  for r in
    select id, gacha_weight from public.cards
    where gacha_weight > 0 and (not p_min_rare or rarity <> 'common')
    order by id
  loop
    v_acc := v_acc + r.gacha_weight;
    if v_roll < v_acc then
      return r.id;
    end if;
  end loop;

  raise exception 'roll_failed';
end;
$$;

-- Tarik 1x atau 10x. Harga di sini = sumber kebenaran (ubah di sini kalau mau seimbangkan).
--   gem : 1x = 100,  10x = 900
--   coin: 1x = 500,  10x = 4500
-- Tarikan ke-10 pada paket 10x dijamin minimal rare.
create function public.pull_gacha(p_count int, p_currency text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_cost    bigint;
  v_profile public.profiles;
  v_cards   text[] := '{}';
  v_card    text;
  i         int;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;
  if p_count not in (1, 10) then
    raise exception 'invalid_count';
  end if;
  if p_currency not in ('coin', 'gem') then
    raise exception 'invalid_currency';
  end if;

  v_cost := case p_currency
    when 'gem'  then case p_count when 1 then 100 else 900  end
    else             case p_count when 1 then 500 else 4500 end
  end;

  -- kunci baris profil supaya dua permintaan bersamaan tidak bisa membelanjakan saldo yang sama
  select * into v_profile from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'profile_missing';
  end if;

  if p_currency = 'gem' then
    if v_profile.gems < v_cost then raise exception 'insufficient_funds'; end if;
    update public.profiles set gems = gems - v_cost where id = v_uid;
  else
    if v_profile.coins < v_cost then raise exception 'insufficient_funds'; end if;
    update public.profiles set coins = coins - v_cost where id = v_uid;
  end if;

  for i in 1 .. p_count loop
    v_card  := public.roll_card(p_count = 10 and i = 10);
    v_cards := v_cards || v_card;

    insert into public.user_cards as uc (user_id, card_id, qty)
    values (v_uid, v_card, 1)
    on conflict (user_id, card_id) do update set qty = uc.qty + 1;
  end loop;

  insert into public.wallet_log (user_id, kind, currency, amount)
  values (v_uid, 'gacha', p_currency, -v_cost);

  select * into v_profile from public.profiles where id = v_uid;
  return jsonb_build_object('cards', to_jsonb(v_cards), 'coins', v_profile.coins, 'gems', v_profile.gems);
end;
$$;

-- ---------- Shop ----------

create function public.buy_card(p_card_id text, p_currency text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid     uuid := auth.uid();
  v_price   int;
  v_profile public.profiles;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;
  if p_currency not in ('coin', 'gem') then
    raise exception 'invalid_currency';
  end if;

  select case p_currency when 'coin' then coin_price else gem_price end
    into v_price
  from public.cards
  where id = p_card_id;

  if not found then
    raise exception 'card_not_found';
  end if;
  if v_price is null then
    raise exception 'not_for_sale';
  end if;

  select * into v_profile from public.profiles where id = v_uid for update;
  if not found then
    raise exception 'profile_missing';
  end if;

  if p_currency = 'gem' then
    if v_profile.gems < v_price then raise exception 'insufficient_funds'; end if;
    update public.profiles set gems = gems - v_price where id = v_uid;
  else
    if v_profile.coins < v_price then raise exception 'insufficient_funds'; end if;
    update public.profiles set coins = coins - v_price where id = v_uid;
  end if;

  insert into public.user_cards as uc (user_id, card_id, qty)
  values (v_uid, p_card_id, 1)
  on conflict (user_id, card_id) do update set qty = uc.qty + 1;

  insert into public.wallet_log (user_id, kind, currency, amount, card_id)
  values (v_uid, 'shop', p_currency, -v_price, p_card_id);

  select * into v_profile from public.profiles where id = v_uid;
  return jsonb_build_object('coins', v_profile.coins, 'gems', v_profile.gems);
end;
$$;

-- ---------- Hak eksekusi fungsi ----------
-- Secara bawaan Supabase memberi EXECUTE ke semua peran, jadi dicabut dulu lalu diberikan seperlunya.

revoke execute on function public.handle_new_user()                 from public, anon, authenticated;
revoke execute on function public.roll_card(boolean)                from public, anon, authenticated;
revoke execute on function public.pull_gacha(int, text)             from public, anon, authenticated;
revoke execute on function public.buy_card(text, text)              from public, anon, authenticated;
revoke execute on function public.username_available(text)          from public, anon, authenticated;

grant execute on function public.pull_gacha(int, text)     to authenticated;
grant execute on function public.buy_card(text, text)      to authenticated;
grant execute on function public.username_available(text)  to anon, authenticated;

-- ---------- Data kartu ----------
-- Peluang gacha (jumlah bobot = 10000): common 60%, rare 25%, epic 11%, legendary 4%.

insert into public.cards (id, name, cost, power, rarity, gacha_weight, coin_price, gem_price, is_starter) values
  -- common
  ('c1', 'Prajurit',       1,  2, 'common',    1500,  200, null, true),
  ('c2', 'Pemanah',        1,  1, 'common',    1500,  200, null, true),
  ('c3', 'Penjaga',        2,  3, 'common',    1500,  200, null, true),
  ('c4', 'Tabib',          2,  1, 'common',    1500,  200, null, true),
  -- rare
  ('c5', 'Ksatria',        3,  5, 'rare',       625,  700,   80, true),
  ('c6', 'Panglima',       3,  2, 'rare',       625,  700,   80, false),
  ('c7', 'Raksasa',        4,  7, 'rare',       625,  700,   80, false),
  ('skulltron', 'Skulltron', 1, 2, 'rare',      625,  700,   80, false),
  -- epic
  ('nero',    'Nero Salvatore', 4,  6, 'epic',  367, 2500,  250, false),
  ('robocop', 'Robocop',        2,  4, 'epic',  367, 2500,  250, false),
  ('c8',      'Naga',           5,  9, 'epic',  367, 2500,  250, false),
  -- legendary (hanya gem di shop)
  ('noa',   'Noa',          5,  5, 'legendary', 133, null,  600, false),
  ('dagon', 'Dagon Primus', 6, 10, 'legendary', 133, null,  600, false),
  ('c9',    'Raja',         6, 12, 'legendary', 133, null,  600, false);
