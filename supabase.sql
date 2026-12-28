-- 1) بدل  PUT_PASSWORD_HERE  (السطر اللي تحت) بكلمة السر ديالك
-- 2) انسخ الملف كامل ف Supabase > SQL Editor ودير Run
create extension if not exists pgcrypto with schema extensions;
drop table if exists public.admins cascade;
create table if not exists public.store (id int primary key check (id = 1), data jsonb not null);
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) <= 100),
  phone text not null check (char_length(phone) <= 30),
  city text not null check (char_length(city) <= 100),
  addr text not null check (char_length(addr) <= 300),
  items jsonb not null check (pg_column_size(items) < 10000),
  total numeric not null check (total >= 0)
);
create table if not exists public.secret (id int primary key check (id = 1), hash text not null, fails int not null default 0, locked_until timestamptz);
insert into public.secret (id, hash) values (1, extensions.crypt('PUT_PASSWORD_HERE', extensions.gen_salt('bf')))
  on conflict (id) do update set hash = excluded.hash, fails = 0, locked_until = null;

alter table public.store enable row level security;
alter table public.orders enable row level security;
alter table public.secret enable row level security;
revoke all on public.secret, public.store, public.orders from anon, authenticated;
grant select on public.store to anon, authenticated;
grant insert on public.orders to anon, authenticated;
drop policy if exists "public reads store" on public.store;
create policy "public reads store" on public.store for select using (true);
drop policy if exists "anyone sends order" on public.orders;
create policy "anyone sends order" on public.orders for insert to anon, authenticated with check (true);

-- 5 محاولات غالطة = توقيف 15 دقيقة
create or replace function public.admin_login(p text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare s public.secret;
begin
  select * into s from public.secret where id = 1 for update;
  if s.locked_until > now() then return 'locked'; end if;
  if s.hash = crypt(p, s.hash) then
    update public.secret set fails = 0, locked_until = null where id = 1; return 'ok';
  end if;
  update public.secret set fails = case when fails >= 4 then 0 else fails + 1 end,
    locked_until = case when fails >= 4 then now() + interval '15 minutes' end where id = 1;
  return 'bad';
end $$;

create or replace function public.publish_store(p text, d jsonb) returns text
language plpgsql security definer set search_path = public as $$
declare r text := public.admin_login(p);
begin
  if r = 'ok' then
    insert into public.store values (1, d) on conflict (id) do update set data = excluded.data;
  end if;
  return r;
end $$;

create or replace function public.admin_orders(p text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare r text := public.admin_login(p);
begin
  return jsonb_build_object('status', r, 'orders', case when r = 'ok' then
    coalesce((select jsonb_agg(o order by o.created_at desc) from (select * from public.orders order by created_at desc limit 100) o), '[]'::jsonb) end);
end $$;

create or replace function public.delete_order(p text, order_id bigint) returns text
language plpgsql security definer set search_path = public as $$
declare r text := public.admin_login(p);
begin
  if r = 'ok' then delete from public.orders where id = order_id; end if;
  return r;
end $$;
