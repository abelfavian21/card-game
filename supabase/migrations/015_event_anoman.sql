-- Event gacha Anoman: peluang 2% per tarikan, pasti dapat paling lambat tarikan ke-40.
-- Sama seperti event Momo (010, 011, 013). Tabel event_pity dipakai bersama (event_id = 'anoman').
-- JALANKAN file ini di SQL Editor Supabase (atau supabase db push) sebelum event dibuka.

create function public.pull_event_anoman_core(p_count int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := auth.uid();
  v_cost bigint;
  v_profile public.profiles;
  v_cards text[] := '{}';
  v_card text;
  v_pity int;
  i int;
begin
  if v_uid is null then raise exception 'not_authenticated'; end if;
  if p_count is null or p_count not in (1, 10) then raise exception 'invalid_count'; end if;
  v_cost := case p_count when 1 then 100 else 900 end;

  select * into v_profile from public.profiles where id = v_uid for update;
  if not found then raise exception 'profile_missing'; end if;
  if v_profile.gems < v_cost then raise exception 'insufficient_funds'; end if;
  update public.profiles set gems = gems - v_cost where id = v_uid;

  insert into public.event_pity (user_id, event_id) values (v_uid, 'anoman') on conflict do nothing;
  select pulls into v_pity from public.event_pity where user_id = v_uid and event_id = 'anoman';

  for i in 1 .. p_count loop
    v_pity := v_pity + 1;
    if v_pity >= 40 or random() < 0.02 then
      v_card := 'anoman';
    else
      v_card := public.roll_card(p_count = 10 and i = 10);
    end if;
    if v_card = 'anoman' then v_pity := 0; end if;
    v_cards := v_cards || v_card;
    insert into public.user_cards as uc (user_id, card_id, qty) values (v_uid, v_card, 1)
    on conflict (user_id, card_id) do update set qty = uc.qty + 1;
  end loop;

  update public.event_pity set pulls = v_pity where user_id = v_uid and event_id = 'anoman';
  insert into public.wallet_log (user_id, kind, currency, amount) values (v_uid, 'gacha', 'gem', -v_cost);
  select * into v_profile from public.profiles where id = v_uid;
  return jsonb_build_object('cards', to_jsonb(v_cards), 'coins', v_profile.coins, 'gems', v_profile.gems, 'pity', v_pity);
end; $$;

revoke execute on function public.pull_event_anoman_core(int) from public, anon, authenticated;

-- Item spesial event (disimpan di user_banners, sama seperti Momo):
--   anoman (banner "Alengka Membara"), anoman-avatar (foto "Anoman Dewa"), anoman-border (border "Mahkota Kencana")
-- Peluang per tarikan: banner 3%, foto 2%, border 2%. Ketiganya pasti didapat saat Anoman keluar.
create function public.pull_event_anoman(p_count int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_res jsonb;
  v_items text[] := '{}';
  v_item text;
  v_anoman boolean;
  v_rows int;
begin
  v_res := public.pull_event_anoman_core(p_count);
  v_anoman := (v_res->'cards') ? 'anoman';
  foreach v_item in array array['anoman','anoman-avatar','anoman-border'] loop
    if v_anoman or random() < 1 - power(case v_item when 'anoman' then 0.97 else 0.98 end, p_count) then
      insert into public.user_banners (user_id, banner_id) values (auth.uid(), v_item) on conflict do nothing;
      get diagnostics v_rows = row_count;
      if v_rows > 0 then v_items := v_items || v_item; end if;
    end if;
  end loop;
  return v_res || jsonb_build_object('items', to_jsonb(v_items));
end; $$;

revoke execute on function public.pull_event_anoman(int) from public, anon, authenticated;
grant execute on function public.pull_event_anoman(int) to authenticated;

-- set_look: foto/border spesial sekarang boleh milik Momo ATAU Anoman (harus sudah dimiliki).
-- set_banner tidak perlu diubah: banner 'anoman' cukup ada di user_banners.
create or replace function public.set_look(p_kind text, p_id text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_item text;
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if p_kind = 'avatar' and p_id in ('nero','owl','astrid','dagon') then
    update public.profiles set avatar = p_id where id = auth.uid(); return;
  end if;
  if p_kind = 'border' and p_id in ('gold','violet','ice') then
    update public.profiles set border = p_id where id = auth.uid(); return;
  end if;
  if p_kind is null or p_kind not in ('avatar','border') or p_id is null or p_id not in ('momo','anoman')
  then raise exception 'invalid_item'; end if;
  v_item := p_id || '-' || p_kind;
  if not exists (select 1 from public.user_banners where user_id = auth.uid() and banner_id = v_item)
  then raise exception 'item_locked'; end if;
  if p_kind = 'avatar' then update public.profiles set avatar = p_id where id = auth.uid();
  else update public.profiles set border = p_id where id = auth.uid(); end if;
end; $$;
