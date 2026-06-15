create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  avatar_initial text not null,
  avatar_color text not null,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bead_colors (
  id text primary key,
  code text not null unique,
  name text not null,
  hex text not null,
  rgb int[] not null,
  lab double precision[] not null,
  sort_order int not null
);

create table if not exists public.user_bead_inventory (
  user_id uuid not null references auth.users(id) on delete cascade,
  color_id text not null references public.bead_colors(id),
  quantity int not null default 0 check (quantity >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, color_id)
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  canvas_width int not null default 0 check (canvas_width >= 0),
  canvas_height int not null default 0 check (canvas_height >= 0),
  status text not null default 'draft',
  original_r2_key text,
  processing_params jsonb not null default '{}'::jsonb,
  cell_data jsonb,
  usage_data jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_cells (
  project_id uuid not null references public.projects(id) on delete cascade,
  x int not null,
  y int not null,
  color_id text references public.bead_colors(id),
  primary key (project_id, x, y)
);

create table if not exists public.project_color_usage (
  project_id uuid not null references public.projects(id) on delete cascade,
  color_id text not null references public.bead_colors(id),
  needed int not null default 0,
  available int not null default 0,
  missing int not null default 0,
  primary key (project_id, color_id)
);

alter table public.profiles enable row level security;
alter table public.user_bead_inventory enable row level security;
alter table public.projects enable row level security;
alter table public.project_cells enable row level security;
alter table public.project_color_usage enable row level security;

create policy "profiles are owned by users" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "inventory is owned by users" on public.user_bead_inventory
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "projects are owned by users" on public.projects
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "cells follow project ownership" on public.project_cells
  for all using (
    exists (
      select 1 from public.projects
      where projects.id = project_cells.project_id
      and projects.user_id = auth.uid()
    )
  );

create policy "usage follows project ownership" on public.project_color_usage
  for all using (
    exists (
      select 1 from public.projects
      where projects.id = project_color_usage.project_id
      and projects.user_id = auth.uid()
    )
  );
