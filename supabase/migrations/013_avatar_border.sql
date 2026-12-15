-- Sudah diterapkan ke database (nama migrasi: avatar_border).
alter table public.profiles add column avatar text not null default 'nero';
alter table public.profiles add column border text not null default 'gold';

create function public.set_look(p_kind text, p_id text)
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
  if p_id is distinct from 'momo' or p_kind is null or p_kind not in ('avatar','border') then raise exception 'invalid_item'; end if;
  v_item := 'momo-' || p_kind;
  if not exists (select 1 from public.user_banners where user_id = auth.uid() and banner_id = v_item)
  then raise exception 'item_locked'; end if;
  if p_kind = 'avatar' then update public.profiles set avatar = 'momo' where id = auth.uid();
  else update public.profiles set border = 'momo' where id = auth.uid(); end if;
end; $$;
revoke execute on function public.set_look(text, text) from public, anon, authenticated;
grant execute on function public.set_look(text, text) to authenticated;

create or replace function public.pull_event_momo(p_count int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_res jsonb;
  v_items text[] := '{}';
  v_item text;
  v_momo boolean;
  v_rows int;
begin
  v_res := public.pull_event_momo_core(p_count);
  v_momo := (v_res->'cards') ? 'momo';
  foreach v_item in array array['momo','momo-avatar','momo-border'] loop
    if v_momo or random() < 1 - power(case v_item when 'momo' then 0.97 else 0.98 end, p_count) then
      insert into public.user_banners (user_id, banner_id) values (auth.uid(), v_item) on conflict do nothing;
      get diagnostics v_rows = row_count;
      if v_rows > 0 then v_items := v_items || v_item; end if;
    end if;
  end loop;
  return v_res || jsonb_build_object('items', to_jsonb(v_items));
end; $$;
