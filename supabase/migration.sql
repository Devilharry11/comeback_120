-- Comeback // 120 — database schema
-- Run this once in Supabase → SQL Editor (or via `supabase db push` if you use the CLI).

create extension if not exists "pgcrypto";

create table if not exists public.comeback_state (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  state      jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Row Level Security: every user can only ever read/write their own row.
alter table public.comeback_state enable row level security;

create policy "select own state"
  on public.comeback_state for select
  using (auth.uid() = user_id);

create policy "insert own state"
  on public.comeback_state for insert
  with check (auth.uid() = user_id);

create policy "update own state"
  on public.comeback_state for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Optional but recommended: keep updated_at accurate server-side too.
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_comeback_state_updated_at on public.comeback_state;
create trigger trg_comeback_state_updated_at
  before update on public.comeback_state
  for each row execute function public.set_updated_at();
