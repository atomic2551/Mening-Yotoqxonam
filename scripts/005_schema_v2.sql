-- Drop everything (MVP, safe to reset)
drop table if exists public.attendance cascade;
drop table if exists public.applications cascade;
drop table if exists public.rooms cascade;
drop table if exists public.dormitories cascade;
drop table if exists public.profiles cascade;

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
