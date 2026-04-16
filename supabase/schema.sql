create extension if not exists pgcrypto;

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  created_at timestamptz not null default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  onboarding_complete boolean not null default false,
  height text,
  weight text,
  age integer,
  fitness_level text,
  injuries text,
  goals text,
  schedule text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'Untitled Note',
  content text not null default '',
  links text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  domain text not null,
  role text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.workouts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_label text not null,
  focus text not null,
  duration text,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  source_text text not null,
  extracted_skills text[] not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.profiles enable row level security;
alter table public.notes enable row level security;
alter table public.chats enable row level security;
alter table public.workouts enable row level security;
alter table public.skills enable row level security;

create policy "users can manage own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "users can manage own notes" on public.notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users can manage own chats" on public.chats for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users can manage own workouts" on public.workouts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "users can manage own skills" on public.skills for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

