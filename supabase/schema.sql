-- UdonTextureLog: Supabase 用スキーマ（無料枠の個人利用向け）
-- ダッシュボード https://supabase.com の SQL Editor に貼り付けて実行してください。
--
-- 事前設定（Authentication）:
-- 1. Providers で Email を有効化
-- 2. URL configuration: Site URL に本番 URL（開発時は http://localhost:5173）
-- 3. Redirect URLs に http://localhost:5173 と本番オリジンを追加
--
-- フロントの .env に VITE_SUPABASE_URL と VITE_SUPABASE_ANON_KEY を設定

create table if not exists public.udon_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  store_name text not null,
  menu_name text not null,
  date text not null,
  condition text not null check (condition in ('hot', 'cold')),
  core_hardness smallint not null check (core_hardness between 1 and 5),
  surface_softness smallint not null check (surface_softness between 1 and 5),
  elasticity smallint not null check (elasticity between 1 and 5),
  smoothness smallint not null check (smoothness between 1 and 5),
  koshi smallint not null check (koshi between 1 and 5),
  overall_rating smallint not null check (overall_rating between 1 and 5),
  created_at timestamptz not null default now()
);

create index if not exists udon_logs_user_created_idx
  on public.udon_logs (user_id, created_at desc);

alter table public.udon_logs enable row level security;

drop policy if exists "udon_logs_select_own" on public.udon_logs;
create policy "udon_logs_select_own"
  on public.udon_logs for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "udon_logs_insert_own" on public.udon_logs;
create policy "udon_logs_insert_own"
  on public.udon_logs for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "udon_logs_delete_own" on public.udon_logs;
create policy "udon_logs_delete_own"
  on public.udon_logs for delete
  to authenticated
  using ((select auth.uid()) = user_id);
