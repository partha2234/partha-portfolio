create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  record_id text unique,
  title text not null default '',
  category text not null default '',
  description text not null default '',
  image_url text not null default '',
  display_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id)
);

create table if not exists public.admin_activity_logs (
  id uuid primary key default gen_random_uuid(),
  action text not null,
  module text not null,
  actor_email text,
  actor_id uuid,
  created_at timestamptz not null default now()
);

alter table public.workshops add column if not exists category text not null default '';

alter table public.gallery enable row level security;
alter table public.admin_activity_logs enable row level security;

drop policy if exists "public reads published gallery" on public.gallery;
create policy "public reads published gallery"
on public.gallery for select
to anon, authenticated
using (published = true);

drop policy if exists "admins manage gallery" on public.gallery;
create policy "admins manage gallery"
on public.gallery for all
to authenticated
using (public.is_portfolio_admin())
with check (public.is_portfolio_admin());

drop policy if exists "admins read activity logs" on public.admin_activity_logs;
create policy "admins read activity logs"
on public.admin_activity_logs for select
to authenticated
using (public.is_portfolio_admin());

drop policy if exists "admins insert activity logs" on public.admin_activity_logs;
create policy "admins insert activity logs"
on public.admin_activity_logs for insert
to authenticated
with check (public.is_portfolio_admin());

grant select on public.gallery to anon, authenticated;
grant all on public.gallery to authenticated;
grant select, insert on public.admin_activity_logs to authenticated;

do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = 'gallery'
    ) then
      execute 'alter publication supabase_realtime add table public.gallery';
    end if;
  end if;
end;
$$;
