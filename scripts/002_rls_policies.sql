-- Row Level Security

alter table public.profiles enable row level security;
alter table public.dormitories enable row level security;
alter table public.rooms enable row level security;
alter table public.applications enable row level security;
alter table public.attendance enable row level security;

-- PROFILES
drop policy if exists "profiles_select_own" on public.profiles;
drop policy if exists "profiles_insert_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
drop policy if exists "profiles_admin_all" on public.profiles;

create policy "profiles_select_own" on public.profiles for select
  using (auth.uid() = id or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "profiles_insert_own" on public.profiles for insert
  with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update
  using (auth.uid() = id);

-- DORMITORIES — hamma o'qiy oladi; faqat admin yozadi
drop policy if exists "dormitories_select_all" on public.dormitories;
drop policy if exists "dormitories_admin_write" on public.dormitories;

create policy "dormitories_select_all" on public.dormitories for select
  using (true);
create policy "dormitories_admin_write" on public.dormitories for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- ROOMS — hamma o'qiy oladi; faqat admin yozadi
drop policy if exists "rooms_select_all" on public.rooms;
drop policy if exists "rooms_admin_write" on public.rooms;

create policy "rooms_select_all" on public.rooms for select
  using (true);
create policy "rooms_admin_write" on public.rooms for all
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- APPLICATIONS
drop policy if exists "apps_select_own_or_admin" on public.applications;
drop policy if exists "apps_insert_own" on public.applications;
drop policy if exists "apps_update_own_pending" on public.applications;
drop policy if exists "apps_admin_update" on public.applications;

create policy "apps_select_own_or_admin" on public.applications for select
  using (user_id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "apps_insert_own" on public.applications for insert
  with check (user_id = auth.uid());
create policy "apps_update_own_pending" on public.applications for update
  using (user_id = auth.uid() and status = 'pending');
create policy "apps_admin_update" on public.applications for update
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));

-- ATTENDANCE
drop policy if exists "att_select_own_or_admin" on public.attendance;
drop policy if exists "att_insert_own" on public.attendance;
drop policy if exists "att_update_own" on public.attendance;

create policy "att_select_own_or_admin" on public.attendance for select
  using (user_id = auth.uid() or exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
create policy "att_insert_own" on public.attendance for insert
  with check (user_id = auth.uid());
create policy "att_update_own" on public.attendance for update
  using (user_id = auth.uid());
