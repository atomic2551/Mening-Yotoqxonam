-- Haqiqiy ish jarayoni: yashovchilar, xona bandligi, tasdiqlash va davomat.
-- Barcha muhim yozuvlar shu yerdagi funksiyalar orqali o'tadi; xatolar
-- o'zgarmas kod (masalan ROOM_FULL) bilan qaytadi, matnini ilova tarjima qiladi.

-- ---------------------------------------------------------------- profiles
alter table public.profiles
  add column gender text check (gender in ('male','female')),
  add constraint profiles_full_name_len check (char_length(full_name) <= 120) not valid,
  add constraint profiles_phone_format check (phone is null or phone ~ '^\+?[0-9]{9,15}$') not valid;

insert into public.profiles (id, email, full_name)
select id, email, raw_user_meta_data ->> 'full_name' from auth.users
on conflict (id) do nothing;

create function public.handle_user_email_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- Funksiya faqat chaqiruvchining o'zi haqida javob beradi.
create or replace function public.is_admin(uid uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = uid and uid = auth.uid() and role = 'admin'
  );
$$;

-- ------------------------------------------------------------- dormitories
alter table public.dormitories
  add column is_active boolean not null default true,
  add column checkin_start time not null default '20:00',
  add column checkin_end time not null default '23:59',
  add constraint dormitories_checkin_window check (checkin_start < checkin_end),
  add constraint dormitories_coordinates check (latitude between -90 and 90 and longitude between -180 and 180),
  add constraint dormitories_radius check (geofence_radius_m between 20 and 2000);

-- ------------------------------------------------------------------- rooms
-- offline_occupied: tizimda hisobi yo'q yashovchilar soni (admin kiritadi).
-- occupied: faqat trigger hisoblaydi.
alter table public.rooms add column offline_occupied integer not null default 0;
update public.rooms set offline_occupied = least(greatest(occupied, 0), capacity), occupied = least(greatest(occupied, 0), capacity);
alter table public.rooms
  add constraint rooms_capacity_range check (capacity between 1 and 50),
  add constraint rooms_occupied_range check (occupied between 0 and capacity),
  add constraint rooms_offline_range check (offline_occupied >= 0),
  add constraint rooms_price_range check (price is null or price >= 0),
  add constraint rooms_number_unique unique (dormitory_id, room_number);

-- ------------------------------------------------------------ applications
-- profiles'ga bog'lanmasa, admin sahifadagi so'rov (applications + profiles) ishlamaydi.
alter table public.applications
  drop constraint applications_user_id_fkey,
  drop constraint applications_dormitory_id_fkey,
  add constraint applications_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade,
  add constraint applications_dormitory_id_fkey foreign key (dormitory_id) references public.dormitories(id) on delete restrict,
  add column decided_at timestamptz,
  add column decided_by uuid references auth.users(id) on delete set null;

update public.applications a set status = 'cancelled', updated_at = now()
where a.status = 'pending' and exists (
  select 1 from public.applications b
  where b.user_id = a.user_id and b.status = 'pending'
    and (b.created_at, b.id) > (a.created_at, a.id));

create unique index applications_one_pending on public.applications(user_id) where status = 'pending';

-- -------------------------------------------------------------- attendance
alter table public.attendance
  drop constraint attendance_user_id_fkey,
  add constraint attendance_user_id_fkey foreign key (user_id) references public.profiles(id) on delete cascade;

-- ------------------------------------------------------------- residencies
create table public.residencies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  dormitory_id uuid not null references public.dormitories(id) on delete restrict,
  room_id uuid not null references public.rooms(id) on delete restrict,
  application_id uuid references public.applications(id) on delete set null,
  start_date date not null,
  end_date date,
  created_at timestamptz not null default now(),
  check (end_date is null or end_date >= start_date)
);
create unique index residencies_one_active on public.residencies(user_id) where end_date is null;
create index idx_residencies_room on public.residencies(room_id) where end_date is null;
create index idx_residencies_dormitory on public.residencies(dormitory_id);

-- ------------------------------------------------------------------ siyosat
-- (select ...) funksiyani har qatorda emas, so'rovga bir marta chaqiradi.
alter table public.residencies enable row level security;
create policy "residencies_select_own_or_admin" on public.residencies for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin((select auth.uid()))));

alter policy "profiles_select_own_or_admin" on public.profiles to authenticated
  using (id = (select auth.uid()) or (select public.is_admin((select auth.uid()))));
alter policy "profiles_update_own_or_admin" on public.profiles to authenticated
  using (id = (select auth.uid()) or (select public.is_admin((select auth.uid()))));
alter policy "applications_select_own_or_admin" on public.applications to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin((select auth.uid()))));
alter policy "attendance_select_own_or_admin" on public.attendance to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin((select auth.uid()))));
-- Yashirilgan yotoqxonani faqat admin va unga aloqador talaba ko'radi.
drop policy "dormitories_select_public" on public.dormitories;
drop policy "dormitories_admin_all" on public.dormitories;
create policy "dormitories_select_guest" on public.dormitories for select to anon using (is_active);
create policy "dormitories_select_user" on public.dormitories for select to authenticated
  using (is_active
         or (select public.is_admin((select auth.uid())))
         or id in (select dormitory_id from public.applications where user_id = (select auth.uid()))
         or id in (select dormitory_id from public.residencies where user_id = (select auth.uid())));
create policy "dormitories_admin_insert" on public.dormitories for insert to authenticated
  with check ((select public.is_admin((select auth.uid()))));
create policy "dormitories_admin_update" on public.dormitories for update to authenticated
  using ((select public.is_admin((select auth.uid()))));

-- Xona o'z yotoqxonasi ko'ringan odamga ko'rinadi.
drop policy "rooms_select_public" on public.rooms;
drop policy "rooms_admin_all" on public.rooms;
create policy "rooms_select_visible" on public.rooms for select to anon, authenticated
  using (dormitory_id in (select id from public.dormitories));
create policy "rooms_admin_insert" on public.rooms for insert to authenticated
  with check ((select public.is_admin((select auth.uid()))));
create policy "rooms_admin_update" on public.rooms for update to authenticated
  using ((select public.is_admin((select auth.uid()))));
create policy "rooms_admin_delete" on public.rooms for delete to authenticated
  using ((select public.is_admin((select auth.uid()))));

-- ----------------------------------------------------- bandlik hisoblagichi
create function public.compute_room_occupancy()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  new.occupied := new.offline_occupied
    + (select count(*) from public.residencies where room_id = new.id and end_date is null);
  if new.occupied > new.capacity then raise exception 'ROOM_OVER_CAPACITY'; end if;
  return new;
end;
$$;
create trigger rooms_compute_occupancy before insert or update on public.rooms
  for each row execute function public.compute_room_occupancy();

create function public.refresh_dormitory_totals()
returns trigger language plpgsql security definer set search_path = public as $$
declare d uuid;
begin
  for d in select distinct x from unnest(array[
      case when tg_op <> 'DELETE' then new.dormitory_id end,
      case when tg_op <> 'INSERT' then old.dormitory_id end]) x where x is not null order by x
  loop
    perform 1 from public.dormitories where id = d for update;
    update public.dormitories set
      total_capacity = (select coalesce(sum(capacity), 0) from public.rooms where dormitory_id = d),
      available_spots = (select coalesce(sum(capacity - occupied), 0) from public.rooms where dormitory_id = d)
    where id = d;
  end loop;
  return null;
end;
$$;
create trigger rooms_refresh_totals after insert or update or delete on public.rooms
  for each row execute function public.refresh_dormitory_totals();

create function public.refresh_room_after_residency()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  update public.rooms set offline_occupied = offline_occupied
  where id in (case when tg_op <> 'DELETE' then new.room_id end,
               case when tg_op <> 'INSERT' then old.room_id end);
  return null;
end;
$$;
create trigger residencies_refresh_room after insert or update or delete on public.residencies
  for each row execute function public.refresh_room_after_residency();

update public.rooms set offline_occupied = offline_occupied;
update public.dormitories d set total_capacity = 0, available_spots = 0
where not exists (select 1 from public.rooms where dormitory_id = d.id);

-- ------------------------------------------------------------- yordamchilar
create function public.local_now() returns timestamp language sql stable set search_path = '' as $$
  select now() at time zone 'Asia/Tashkent';
$$;

create function public.assert_admin() returns void
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin(auth.uid()) then raise exception 'NOT_ADMIN'; end if;
end;
$$;

-- ------------------------------------------------------- talaba funksiyalari
create function public.submit_application(p_dormitory_id uuid, p_room_id uuid default null, p_note text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_profile public.profiles;
  v_dorm public.dormitories;
  v_room public.rooms;
  v_id uuid;
begin
  -- Qator qulfi bir vaqtda ikki marta yuborishning oldini oladi.
  select * into v_profile from public.profiles where id = v_uid for update;
  if not found then raise exception 'NOT_AUTHENTICATED'; end if;
  if coalesce(trim(v_profile.full_name), '') = '' or v_profile.phone is null or v_profile.gender is null then
    raise exception 'PROFILE_INCOMPLETE';
  end if;
  if char_length(p_note) > 1000 then raise exception 'NOTE_TOO_LONG'; end if;
  if exists (select 1 from public.residencies where user_id = v_uid and end_date is null) then
    raise exception 'ALREADY_RESIDENT';
  end if;
  if exists (select 1 from public.applications where user_id = v_uid and status = 'pending') then
    raise exception 'ALREADY_PENDING';
  end if;
  select * into v_dorm from public.dormitories where id = p_dormitory_id and is_active;
  if not found then raise exception 'DORMITORY_NOT_FOUND'; end if;
  if v_dorm.gender <> 'mixed' and v_dorm.gender <> v_profile.gender then raise exception 'GENDER_MISMATCH'; end if;
  if p_room_id is not null then
    select * into v_room from public.rooms where id = p_room_id and dormitory_id = p_dormitory_id;
    if not found then raise exception 'ROOM_NOT_FOUND'; end if;
    if v_room.occupied >= v_room.capacity then raise exception 'ROOM_FULL'; end if;
  end if;
  insert into public.applications (user_id, dormitory_id, room_id, note)
  values (v_uid, p_dormitory_id, p_room_id, nullif(trim(p_note), ''))
  returning id into v_id;
  return v_id;
end;
$$;

create function public.cancel_application(p_application_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.applications set status = 'cancelled', updated_at = now()
  where id = p_application_id and user_id = auth.uid() and status = 'pending';
  if not found then raise exception 'APPLICATION_NOT_PENDING'; end if;
end;
$$;

-- Koordinata saqlanmaydi: faqat masofa va natija yoziladi.
create function public.check_in(p_latitude double precision, p_longitude double precision,
                                p_accuracy_m double precision, p_is_mock boolean default false)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_dorm public.dormitories;
  v_local timestamp := public.local_now();
  v_distance integer;
  v_row public.attendance;
begin
  if v_uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  select d.* into v_dorm from public.residencies r join public.dormitories d on d.id = r.dormitory_id
  where r.user_id = v_uid and r.end_date is null;
  if not found then raise exception 'NOT_RESIDENT'; end if;
  if date_trunc('minute', v_local)::time not between v_dorm.checkin_start and v_dorm.checkin_end then
    raise exception 'OUTSIDE_WINDOW';
  end if;
  if coalesce(p_is_mock, false) then raise exception 'MOCK_LOCATION'; end if;
  if p_latitude is null or p_longitude is null or p_accuracy_m is null
     or p_latitude not between -90 and 90 or p_longitude not between -180 and 180 or p_accuracy_m < 0 then
    raise exception 'INVALID_LOCATION';
  end if;
  if p_accuracy_m > 100 then raise exception 'LOW_ACCURACY'; end if;

  v_distance := round(2 * 6371000 * asin(least(1, sqrt(
    power(sin(radians(p_latitude - v_dorm.latitude) / 2), 2)
    + cos(radians(v_dorm.latitude)) * cos(radians(p_latitude))
      * power(sin(radians(p_longitude - v_dorm.longitude) / 2), 2)))));

  -- Bir kunda bitta yozuv; "ichkarida" natijasi keyin "tashqarida"ga almashmaydi.
  insert into public.attendance as a (user_id, dormitory_id, date, is_inside, distance_m, checked_at)
  values (v_uid, v_dorm.id, v_local::date, v_distance <= v_dorm.geofence_radius_m, v_distance, now())
  on conflict (user_id, date) do update
    set is_inside = excluded.is_inside, distance_m = excluded.distance_m,
        checked_at = excluded.checked_at, dormitory_id = excluded.dormitory_id
    where not a.is_inside;
  select * into v_row from public.attendance where user_id = v_uid and date = v_local::date;
  return jsonb_build_object('date', v_row.date, 'is_inside', v_row.is_inside,
                            'distance_m', v_row.distance_m, 'checked_at', v_row.checked_at);
end;
$$;

-- -------------------------------------------------------- admin funksiyalari
create function public.approve_application(p_application_id uuid, p_room_id uuid, p_admin_note text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_app public.applications;
  v_room public.rooms;
  v_dorm public.dormitories;
  v_gender text;
  v_id uuid;
begin
  perform public.assert_admin();
  select * into v_app from public.applications where id = p_application_id for update;
  if not found or v_app.status <> 'pending' then raise exception 'APPLICATION_NOT_PENDING'; end if;
  select * into v_room from public.rooms where id = p_room_id and dormitory_id = v_app.dormitory_id for update;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  if v_room.occupied >= v_room.capacity then raise exception 'ROOM_FULL'; end if;
  select * into v_dorm from public.dormitories where id = v_app.dormitory_id;
  select gender into v_gender from public.profiles where id = v_app.user_id;
  if v_dorm.gender <> 'mixed' and v_dorm.gender is distinct from v_gender then raise exception 'GENDER_MISMATCH'; end if;
  if exists (select 1 from public.residencies where user_id = v_app.user_id and end_date is null) then
    raise exception 'ALREADY_RESIDENT';
  end if;
  update public.applications set status = 'approved', room_id = p_room_id,
    admin_note = nullif(trim(p_admin_note), ''), decided_at = now(), decided_by = auth.uid(), updated_at = now()
  where id = p_application_id;
  insert into public.residencies (user_id, dormitory_id, room_id, application_id, start_date)
  values (v_app.user_id, v_app.dormitory_id, p_room_id, p_application_id, public.local_now()::date)
  returning id into v_id;
  return v_id;
end;
$$;

create function public.reject_application(p_application_id uuid, p_admin_note text)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_admin();
  if coalesce(trim(p_admin_note), '') = '' then raise exception 'REASON_REQUIRED'; end if;
  update public.applications set status = 'rejected', admin_note = trim(p_admin_note),
    decided_at = now(), decided_by = auth.uid(), updated_at = now()
  where id = p_application_id and status = 'pending';
  if not found then raise exception 'APPLICATION_NOT_PENDING'; end if;
end;
$$;

create function public.move_out(p_residency_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare v_room uuid;
begin
  perform public.assert_admin();
  select room_id into v_room from public.residencies where id = p_residency_id and end_date is null for update;
  if not found then raise exception 'RESIDENCY_NOT_ACTIVE'; end if;
  perform 1 from public.rooms where id = v_room for update;
  update public.residencies set end_date = greatest(public.local_now()::date, start_date) where id = p_residency_id;
end;
$$;

create function public.transfer_resident(p_residency_id uuid, p_room_id uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare
  v_old public.residencies;
  v_room public.rooms;
  v_dorm public.dormitories;
  v_gender text;
  v_id uuid;
begin
  perform public.assert_admin();
  select * into v_old from public.residencies where id = p_residency_id and end_date is null for update;
  if not found then raise exception 'RESIDENCY_NOT_ACTIVE'; end if;
  if v_old.room_id = p_room_id then raise exception 'SAME_ROOM'; end if;
  -- Ikkala xonani bir xil tartibda qulflash o'zaro kutib qolishning oldini oladi.
  perform 1 from public.rooms where id in (v_old.room_id, p_room_id) order by id for update;
  select * into v_room from public.rooms where id = p_room_id;
  if not found then raise exception 'ROOM_NOT_FOUND'; end if;
  if v_room.occupied >= v_room.capacity then raise exception 'ROOM_FULL'; end if;
  select * into v_dorm from public.dormitories where id = v_room.dormitory_id;
  select gender into v_gender from public.profiles where id = v_old.user_id;
  if v_dorm.gender <> 'mixed' and v_dorm.gender is distinct from v_gender then raise exception 'GENDER_MISMATCH'; end if;
  update public.residencies set end_date = greatest(public.local_now()::date, start_date) where id = p_residency_id;
  insert into public.residencies (user_id, dormitory_id, room_id, application_id, start_date)
  values (v_old.user_id, v_room.dormitory_id, p_room_id, v_old.application_id, public.local_now()::date)
  returning id into v_id;
  return v_id;
end;
$$;

create function public.set_role_by_email(p_email text, p_role text)
returns void language plpgsql security definer set search_path = public as $$
declare v_id uuid;
begin
  perform public.assert_admin();
  if p_role is null or p_role not in ('student','admin') then raise exception 'INVALID_ROLE'; end if;
  select id into v_id from auth.users
  where lower(email) = lower(trim(p_email)) and email_confirmed_at is not null;
  if not found then raise exception 'USER_NOT_FOUND'; end if;
  if v_id = auth.uid() then raise exception 'CANNOT_CHANGE_SELF'; end if;
  update public.profiles set role = p_role where id = v_id;
end;
$$;

create function public.attendance_report(p_dormitory_id uuid, p_date date)
returns table (user_id uuid, full_name text, phone text, room_number text,
               status text, distance_m integer, checked_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.assert_admin();
  return query
    select p.id, coalesce(nullif(p.full_name, ''), p.email), p.phone, ro.room_number,
           case when a.id is null then 'missing' when a.is_inside then 'present' else 'absent' end,
           a.distance_m, a.checked_at
    from public.residencies r
    join public.profiles p on p.id = r.user_id
    join public.rooms ro on ro.id = r.room_id
    left join public.attendance a on a.user_id = r.user_id and a.date = p_date
    where r.dormitory_id = p_dormitory_id
      and r.start_date <= p_date and (r.end_date is null or r.end_date > p_date)
    order by ro.room_number, 2, p.id;
end;
$$;

-- ---------------------------------------------------------------- ruxsatlar
-- Supabase loyihalarida standart ruxsatlar har xil (yangilarida jadval avtomatik
-- ochilmaydi), shuning uchun avval hammasi olinadi, keyin keraklisi aniq beriladi.
drop policy "applications_insert_own" on public.applications;
drop policy "applications_update_admin" on public.applications;

revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;

grant select on public.dormitories, public.rooms to anon, authenticated;
grant select on public.profiles, public.applications, public.residencies, public.attendance to authenticated;
grant update (full_name, phone, gender) on public.profiles to authenticated;

grant insert (name, university, address, description, image_url, latitude, longitude, geofence_radius_m,
              price_min, price_max, gender, amenities, is_active, checkin_start, checkin_end),
      update (name, university, address, description, image_url, latitude, longitude, geofence_radius_m,
              price_min, price_max, gender, amenities, is_active, checkin_start, checkin_end)
  on public.dormitories to authenticated;
grant insert (dormitory_id, room_number, capacity, offline_occupied, price),
      update (room_number, capacity, offline_occupied, price), delete
  on public.rooms to authenticated;

grant execute on function
  public.is_admin(uuid), public.submit_application(uuid, uuid, text), public.cancel_application(uuid),
  public.check_in(double precision, double precision, double precision, boolean),
  public.approve_application(uuid, uuid, text), public.reject_application(uuid, text),
  public.move_out(uuid), public.transfer_resident(uuid, uuid),
  public.set_role_by_email(text, text), public.attendance_report(uuid, date)
  to authenticated;
