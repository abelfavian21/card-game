-- Sudah diterapkan ke database (nama migrasi: profile_banner).
alter table public.profiles add column banner text not null default 'default';
create table public.user_banners (
  user_id uuid not null references public.profiles(id) on delete cascade,
  banner_id text not null,
  obtained_at timestamptz not null default now(),
  primary key (user_id, banner_id)
);
alter table public.user_banners enable row level security;
create policy user_banners_own on public.user_banners for select to authenticated using (user_id = auth.uid());
revoke all on public.user_banners from anon, authenticated;
grant select on public.user_banners to authenticated;

create function public.set_banner(p_banner text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if p_banner is null then raise exception 'invalid_banner'; end if;
  if p_banner not in ('default','sunset','neon') and not exists
    (select 1 from public.user_banners where user_id = auth.uid() and banner_id = p_banner)
  then raise exception 'banner_locked'; end if;
  update public.profiles set banner = p_banner where id = auth.uid();
end; $$;
revoke execute on function public.set_banner(text) from public, anon, authenticated;
grant execute on function public.set_banner(text) to authenticated;

alter function public.pull_event_momo(int) rename to pull_event_momo_core;
revoke execute on function public.pull_event_momo_core(int) from public, anon, authenticated;

create function public.pull_event_momo(p_count int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_res jsonb;
  v_rows int := 0;
begin
  v_res := public.pull_event_momo_core(p_count);
  if (v_res->'cards') ? 'momo' or random() < 1 - power(0.97, p_count) then
    insert into public.user_banners (user_id, banner_id) values (auth.uid(), 'momo') on conflict do nothing;
    get diagnostics v_rows = row_count;
  end if;
  return v_res || jsonb_build_object('banner', v_rows > 0);
end; $$;
revoke execute on function public.pull_event_momo(int) from public, anon, authenticated;
grant execute on function public.pull_event_momo(int) to authenticated;
