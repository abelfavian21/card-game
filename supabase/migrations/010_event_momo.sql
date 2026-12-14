-- Event gacha Momo: peluang 2% per tarikan, pasti dapat paling lambat tarikan ke-40.
create table public.event_pity (
  user_id uuid not null references public.profiles(id) on delete cascade,
  event_id text not null,
  pulls int not null default 0,
  primary key (user_id, event_id)
);
alter table public.event_pity enable row level security;
create policy event_pity_own on public.event_pity for select to authenticated using (user_id = auth.uid());
grant select on public.event_pity to authenticated;

create function public.pull_event_momo(p_count int)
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

  insert into public.event_pity (user_id, event_id) values (v_uid, 'momo') on conflict do nothing;
  select pulls into v_pity from public.event_pity where user_id = v_uid and event_id = 'momo';

  for i in 1 .. p_count loop
    v_pity := v_pity + 1;
    if v_pity >= 40 or random() < 0.02 then
      v_card := 'momo';
    else
      v_card := public.roll_card(p_count = 10 and i = 10);
    end if;
    if v_card = 'momo' then v_pity := 0; end if;
    v_cards := v_cards || v_card;
    insert into public.user_cards as uc (user_id, card_id, qty) values (v_uid, v_card, 1)
    on conflict (user_id, card_id) do update set qty = uc.qty + 1;
  end loop;

  update public.event_pity set pulls = v_pity where user_id = v_uid and event_id = 'momo';
  insert into public.wallet_log (user_id, kind, currency, amount) values (v_uid, 'gacha', 'gem', -v_cost);
  select * into v_profile from public.profiles where id = v_uid;
  return jsonb_build_object('cards', to_jsonb(v_cards), 'coins', v_profile.coins, 'gems', v_profile.gems, 'pity', v_pity);
end; $$;

revoke execute on function public.pull_event_momo(int) from public, anon, authenticated;
grant execute on function public.pull_event_momo(int) to authenticated;
