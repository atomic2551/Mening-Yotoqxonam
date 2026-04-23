-- Mening Yotoqxonam — asosiy sxema
-- Yotoqxonalar, xonalar, profillar, arizalar, davomat

-- PROFILES (auth.users ga bog'lanadi)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  role text not null default 'student' check (role in ('student','admin')),
  dormitory_id uuid,
  room_id uuid,
  created_at timestamptz not null default now()
);

-- DORMITORIES
create table if not exists public.dormitories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  university text,
  address text,
  description text,
  image_url text,
  latitude double precision not null,
  longitude double precision not null,
  geofence_radius_meters integer not null default 150,
  price_min integer,
  price_max integer,
  amenities jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- ROOMS
create table if not exists public.rooms (
  id uuid primary key default gen_random_uuid(),
  dormitory_id uuid not null references public.dormitories(id) on delete cascade,
  room_number text not null,
  capacity integer not null,
  occupied integer not null default 0,
  price_per_month integer not null,
  gender text check (gender in ('male','female','any')) default 'any',
  created_at timestamptz not null default now()
);

-- APPLICATIONS (ariza)
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dormitory_id uuid not null references public.dormitories(id) on delete cascade,
  room_id uuid references public.rooms(id) on delete set null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  note text,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ATTENDANCE (davomat)
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  dormitory_id uuid references public.dormitories(id) on delete set null,
  check_date date not null,
  is_inside boolean not null,
  distance_meters integer,
  checked_at timestamptz not null default now(),
  unique (user_id, check_date)
);

create index if not exists idx_applications_user on public.applications(user_id);
create index if not exists idx_applications_status on public.applications(status);
create index if not exists idx_attendance_user_date on public.attendance(user_id, check_date desc);
create index if not exists idx_attendance_date on public.attendance(check_date desc);
create index if not exists idx_rooms_dormitory on public.rooms(dormitory_id);
