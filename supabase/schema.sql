create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  email text,
  profile_type text,
  country text,
  public_link text,
  focus text,
  about text,
  needs text,
  location text,
  languages text[] not null default '{}',
  availability text,
  skills text[] not null default '{}',
  avatar_url text,
  profile_status text not null default 'Draft',
  raw_profile jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id text primary key default ('project-' || gen_random_uuid()::text),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  status text not null default 'Draft',
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.opportunities (
  id text primary key default ('opportunity-' || gen_random_uuid()::text),
  user_id uuid references auth.users(id) on delete set null,
  title text not null,
  organization text not null,
  org_icon text,
  location text,
  commitment text,
  duration text,
  field text,
  description text,
  skills text[] not null default '{}',
  requirements text[] not null default '{}',
  responsibilities text[] not null default '{}',
  featured boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.posts (
  id text primary key default ('post-' || gen_random_uuid()::text),
  user_id uuid references auth.users(id) on delete set null,
  author_id text,
  author_name text,
  title text not null,
  category text,
  text text,
  tags text[] not null default '{}',
  audience text,
  language text,
  link text,
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  post_id text not null,
  author_name text,
  text text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  item_type text not null,
  item_id text not null,
  title text not null,
  meta text,
  href text,
  created_at timestamptz not null default now(),
  unique (user_id, item_type, item_id)
);

create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  opportunity_id text not null,
  availability text,
  skills text,
  motivation text,
  status text not null default 'Pending',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.opportunities enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.saved_items enable row level security;
alter table public.applications enable row level security;

grant select on public.profiles, public.projects, public.opportunities, public.posts, public.comments to anon, authenticated;
grant insert, update, delete on public.profiles, public.projects, public.opportunities, public.posts, public.comments, public.saved_items, public.applications to authenticated;
grant select on public.saved_items, public.applications to authenticated;

drop policy if exists "Public profiles are visible" on public.profiles;
create policy "Public profiles are visible"
on public.profiles for select
to anon, authenticated
using (true);

drop policy if exists "Users create own profile" on public.profiles;
create policy "Users create own profile"
on public.profiles for insert
to authenticated
with check ((select auth.uid()) = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile"
on public.profiles for update
to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "Public projects are visible" on public.projects;
create policy "Public projects are visible"
on public.projects for select
to anon, authenticated
using (true);

drop policy if exists "Users manage own projects" on public.projects;
create policy "Users manage own projects"
on public.projects for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Public opportunities are visible" on public.opportunities;
create policy "Public opportunities are visible"
on public.opportunities for select
to anon, authenticated
using (true);

drop policy if exists "Users manage own opportunities" on public.opportunities;
create policy "Users manage own opportunities"
on public.opportunities for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Public posts are visible" on public.posts;
create policy "Public posts are visible"
on public.posts for select
to anon, authenticated
using (true);

drop policy if exists "Users manage own posts" on public.posts;
create policy "Users manage own posts"
on public.posts for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Public comments are visible" on public.comments;
create policy "Public comments are visible"
on public.comments for select
to anon, authenticated
using (true);

drop policy if exists "Users create own comments" on public.comments;
create policy "Users create own comments"
on public.comments for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own saved items" on public.saved_items;
create policy "Users manage own saved items"
on public.saved_items for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users manage own applications" on public.applications;
create policy "Users manage own applications"
on public.applications for all
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
