-- Enable RLS
alter table public.profiles enable row level security;
alter table public.dormitories enable row level security;
alter table public.rooms enable row level security;
alter table public.applications enable row level security;
alter table public.attendance enable row level security;

-- Helper: is admin?
create or replace function public.is_admin(uid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = uid and role = 'admin'
  );
$$;

-- PROFILES: user reads/edits own, admin reads all
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin(auth.uid()));

create policy "profiles_insert_own"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "profiles_update_own_or_admin"
  on public.profiles for update
  using (auth.uid() = id or public.is_admin(auth.uid()));

-- DORMITORIES: anyone authenticated reads, only admin writes
create policy "dormitories_select_public"
  on public.dormitories for select
  using (true);

create policy "dormitories_admin_all"
  on public.dormitories for all
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- ROOMS: anyone reads, admin writes
create policy "rooms_select_public"
  on public.rooms for select
  using (true);

create policy "rooms_admin_all"
  on public.rooms for all
  using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- APPLICATIONS
create policy "applications_select_own_or_admin"
  on public.applications for select
  using (auth.uid() = user_id or public.is_admin(auth.uid()));

create policy "applications_insert_own"
  on public.applications for insert
  with check (auth.uid() = user_id);

create policy "applications_update_own_or_admin"
  on public.applications for update
  using (auth.uid() = user_id or public.is_admin(auth.uid()));

-- ATTENDANCE: user reads/writes own, admin reads all
create policy "attendance_select_own_or_admin"
  on public.attendance for select
  using (auth.uid() = user_id or public.is_admin(auth.uid()));

create policy "attendance_insert_own"
  on public.attendance for insert
  with check (auth.uid() = user_id);

create policy "attendance_update_own"
  on public.attendance for update
  using (auth.uid() = user_id);
