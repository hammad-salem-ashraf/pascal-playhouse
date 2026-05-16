
-- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

create policy "profiles self select" on public.profiles for select using (auth.uid() = id);
create policy "profiles self insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles self update" on public.profiles for update using (auth.uid() = id);

-- calculations
create table public.calculations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  n integer not null,
  r integer not null,
  result_preview text not null,
  digits integer not null,
  runtime_ms numeric,
  created_at timestamptz not null default now()
);
alter table public.calculations enable row level security;
create index calculations_user_id_idx on public.calculations(user_id, created_at desc);

create policy "calc self select" on public.calculations for select using (auth.uid() = user_id);
create policy "calc self insert" on public.calculations for insert with check (auth.uid() = user_id);
create policy "calc self delete" on public.calculations for delete using (auth.uid() = user_id);

-- auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1)));
  return new;
end; $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();
