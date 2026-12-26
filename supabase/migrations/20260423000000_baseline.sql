-- Boshlang'ich sxema (mavjud v2 bazaning aynan o'zi)
-- PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  role text not null default 'student' check (role in ('student','admin')),
  created_at timestamptz not null default now()
);

-- DORMITORIES
create table public.dormitories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  university text,
  address text,
  description text,
  image_url text,
  latitude double precision not null,
  longitude double precision not null,
  geofence_radius_m integer not null default 150,
  price_min integer,
  price_max integer,
  total_capacity integer not null default 0,
  available_spots integer not null default 0,
  rating numeric(3,2),
  gender text not null default 'mixed' check (gender in ('male','female','mixed')),
  amenities jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- ROOMS
create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  dormitory_id uuid not null references public.dormitories(id) on delete cascade,
  room_number text not null,
  capacity integer not null,
  occupied integer not null default 0,
  price integer,
  created_at timestamptz not null default now()
);

-- APPLICATIONS
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dormitory_id uuid not null references public.dormitories(id) on delete cascade,
  room_id uuid references public.rooms(id) on delete set null,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','cancelled')),
  note text,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ATTENDANCE
create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dormitory_id uuid references public.dormitories(id) on delete set null,
  date date not null,
  is_inside boolean not null,
  distance_m integer,
  checked_at timestamptz not null default now(),
  unique (user_id, date)
);

create index idx_applications_user on public.applications(user_id);
create index idx_applications_status on public.applications(status);
create index idx_attendance_user_date on public.attendance(user_id, date desc);
create index idx_attendance_date on public.attendance(date desc);
create index idx_rooms_dormitory on public.rooms(dormitory_id);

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

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', null)
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();
