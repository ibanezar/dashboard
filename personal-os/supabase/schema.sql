-- Personal OS: ena tabela za vse sinhronizirane sklope (tasks, projects, ideas, ...).
-- Zaženi v Supabase → SQL Editor. Vključi Authentication → Email provider.
create table if not exists public.kv_store (
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  key        text not null,
  value      jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.kv_store enable row level security;

-- Vsak uporabnik vidi in spreminja samo svoje vrstice. Anon ključ brez prijave ne vidi nič.
drop policy if exists "own rows select" on public.kv_store;
drop policy if exists "own rows insert" on public.kv_store;
drop policy if exists "own rows update" on public.kv_store;
drop policy if exists "own rows delete" on public.kv_store;
create policy "own rows select" on public.kv_store for select using (auth.uid() = user_id);
create policy "own rows insert" on public.kv_store for insert with check (auth.uid() = user_id);
create policy "own rows update" on public.kv_store for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "own rows delete" on public.kv_store for delete using (auth.uid() = user_id);
