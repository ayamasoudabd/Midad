-- Midad cloud sync schema. Run this in Supabase SQL Editor.
-- Never expose the service_role key in the PWA.
create table if not exists public.midad_user_data (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.midad_backup_history (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.midad_user_data enable row level security;
alter table public.midad_backup_history enable row level security;

drop policy if exists "Users manage their own Midad data" on public.midad_user_data;
create policy "Users manage their own Midad data"
  on public.midad_user_data for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users manage their own Midad backups" on public.midad_backup_history;
create policy "Users manage their own Midad backups"
  on public.midad_backup_history for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create index if not exists midad_backup_history_user_created_idx
  on public.midad_backup_history (user_id, created_at desc);
