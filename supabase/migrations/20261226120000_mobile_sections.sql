-- Mobil ilova bo'limlari: qavat, sardor, to'lov hisobi, navbat, tozalik, xabarnoma.
-- Ilova jadvallarni to'g'ridan-to'g'ri o'qimaydi: har funksiya rolni o'zi tekshiradi.
-- Admin tanlangan yotoqxonani, sardor o'z qavatini, talaba faqat o'zini ko'radi.

-- ------------------------------------------------------------ qavat va joy
-- shortcut: qavat xona raqamidan olinadi (103 -> 1, 1204 -> 12, boshqasi -> 1); boshqacha raqamlashda ustunni qo'lda kiritiladigan qiling.
alter table public.rooms add column floor smallint not null
  generated always as (greatest(coalesce(substring(room_number from '^(\d{1,2})\d{2}(?:\D|$)')::smallint, 1), 1)) stored;
alter table public.dormitories add column payments_from date not null default date_trunc('month', now())::date;

alter table public.residencies add column bed smallint;
update public.residencies r set bed = b.n
from (select id, row_number() over (partition by room_id order by created_at, id) n from public.residencies where end_date is null) b
where b.id = r.id;
create unique index residencies_one_per_bed on public.residencies(room_id, bed) where end_date is null;

create function public.assign_bed()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  select min(n) into new.bed from public.rooms ro, generate_series(1, ro.capacity) n
  where ro.id = new.room_id
    and n not in (select bed from public.residencies where room_id = new.room_id and end_date is null and bed is not null);
  return new;
end;
$$;
create trigger residencies_assign_bed before insert on public.residencies
  for each row execute function public.assign_bed();

-- ---------------------------------------------------------------- jadvallar
create table public.floor_leaders (
  dormitory_id uuid not null references public.dormitories(id) on delete cascade,
  floor smallint not null,
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  assigned_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (dormitory_id, floor)
);

-- Faqat to'langan oylar yoziladi, qarz yashash muddati va xona narxidan hisoblanadi (charge_rows).
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  dormitory_id uuid not null references public.dormitories(id) on delete restrict,
  month date not null check (extract(day from month) = 1),
  amount integer not null check (amount > 0),
  paid_at timestamptz not null default now(),
  marked_by uuid references auth.users(id) on delete set null,
  voided_at timestamptz,
  voided_by uuid references auth.users(id) on delete set null
);
create unique index payments_one_per_month on public.payments(user_id, month) where voided_at is null;

create table public.duties (
  id uuid primary key default gen_random_uuid(),
  dormitory_id uuid not null references public.dormitories(id) on delete cascade,
  floor smallint not null,
  room_id uuid not null references public.rooms(id) on delete cascade,
  date date not null,
  report text check (char_length(report) between 1 and 1000),
  photo text check (char_length(photo) <= 400000),
  reported_by uuid references public.profiles(id) on delete set null,
  reported_at timestamptz,
  unique (dormitory_id, floor, date)
);
create index idx_duties_room on public.duties(room_id);

create table public.cleanliness (
  id uuid primary key default gen_random_uuid(),
  room_id uuid not null references public.rooms(id) on delete cascade,
  date date not null,
  score smallint not null check (score between 1 and 5),
  comment text check (char_length(comment) <= 500),
  photo text check (char_length(photo) <= 400000),
  scored_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (room_id, date)
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  dormitory_id uuid not null references public.dormitories(id) on delete cascade,
  audience text not null check (audience in ('all','students','leaders','floor')),
  floor smallint,
  type text not null check (type in ('duty','payment','request','system')),
  title text not null check (char_length(title) between 1 and 120),
  message text not null check (char_length(message) between 1 and 1000),
  sent_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  check ((audience = 'floor') = (floor is not null))
);
create index idx_notifications_dormitory on public.notifications(dormitory_id, created_at desc);

create table public.notification_reads (
  notification_id uuid not null references public.notifications(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (notification_id, user_id)
);

-- Qo'lda belgilangan davomat GPS yozuvidan marked_by orqali ajraladi.
alter table public.attendance
  add column excused boolean not null default false,
  add column marked_by uuid references auth.users(id) on delete set null,
  add constraint attendance_excused_absent check (not (excused and is_inside));

alter table public.floor_leaders enable row level security;
alter table public.payments enable row level security;
alter table public.duties enable row level security;
alter table public.cleanliness enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_reads enable row level security;

-- ---------------------------------------------------- ichki yordamchilar
create type public.app_scope as (uid uuid, is_admin boolean, dormitory_id uuid, lead_floor smallint, room_id uuid, floor smallint);

-- Admin uchun p_dormitory_id majburiy, qolganlar uchun e'tiborga olinmaydi.
create function public.my_scope(p_dormitory_id uuid)
returns public.app_scope language plpgsql stable security definer set search_path = public as $$
declare s public.app_scope;
begin
  s.uid := auth.uid();
  if s.uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  s.is_admin := public.is_admin(s.uid);
  if s.is_admin then
    select id into s.dormitory_id from public.dormitories where id = p_dormitory_id;
    if not found then raise exception 'DORMITORY_NOT_FOUND'; end if;
    return s;
  end if;
  select r.dormitory_id, r.room_id, ro.floor into s.dormitory_id, s.room_id, s.floor
  from public.residencies r join public.rooms ro on ro.id = r.room_id
  where r.user_id = s.uid and r.end_date is null;
  if not found then raise exception 'NOT_RESIDENT'; end if;
  -- Boshqa qavatga ko'chgan sardorning huquqi o'z-o'zidan to'xtaydi.
  select l.floor into s.lead_floor from public.floor_leaders l
  where l.user_id = s.uid and l.dormitory_id = s.dormitory_id and l.floor = s.floor;
  return s;
end;
$$;

create function public.assert_manager(s public.app_scope) returns void
language plpgsql immutable set search_path = '' as $$
begin
  if not s.is_admin and s.lead_floor is null then raise exception 'NOT_ALLOWED'; end if;
end;
$$;

create function public.assert_photo(p_photo text) returns void
language plpgsql immutable set search_path = '' as $$
begin
  if p_photo is not null and (char_length(p_photo) > 400000 or p_photo !~ '^/9j/[A-Za-z0-9+/]+=*$') then
    raise exception 'INVALID_PHOTO';
  end if;
end;
$$;

-- Har talabaga har oy bitta hisob. Oy ichida ko'chgan bo'lsa, oxirgi xonasi olinadi.
-- shortcut: to'lanmagan oy xonaning hozirgi narxida hisoblanadi; narx tez-tez o'zgarsa, narxlar tarixi kerak.
create function public.charge_rows(p_dormitory_id uuid, p_user_id uuid)
returns table (user_id uuid, dormitory_id uuid, floor smallint, room_number text, month date, amount integer, paid_at timestamptz)
language sql stable security definer set search_path = public as $$
  with due as (
    select distinct on (r.user_id, m.month) r.user_id, r.dormitory_id, ro.floor, ro.room_number, m.month::date as month, ro.price
    from public.residencies r
    join public.rooms ro on ro.id = r.room_id
    join public.dormitories d on d.id = r.dormitory_id
    cross join lateral generate_series(
      date_trunc('month', greatest(r.start_date, d.payments_from)::timestamp),
      date_trunc('month', coalesce(r.end_date, public.local_now()::date)::timestamp), interval '1 month') m(month)
    where p_user_id is null or r.user_id = p_user_id
    order by r.user_id, m.month, r.end_date desc nulls first, r.created_at desc
  )
  select due.user_id, due.dormitory_id, due.floor, due.room_number, due.month, coalesce(p.amount, due.price), p.paid_at
  from due left join public.payments p on p.user_id = due.user_id and p.month = due.month and p.voided_at is null
  where (p_dormitory_id is null or due.dormitory_id = p_dormitory_id) and coalesce(p.amount, due.price) > 0;
$$;

-- Bugungi navbat: qavatdagi oxirgi navbatchi xonadan keyingi, odam yashaydigan xona.
-- shortcut: navbat ilova ochilganda yaratiladi; hech kim kirmagan kun yozilmaydi, kerak bo'lsa pg_cron qo'shing.
create function public.ensure_duties(p_dormitory_id uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  v_today date := public.local_now()::date;
  v_floor smallint;
  v_last text;
  v_room uuid;
begin
  for v_floor in
    select distinct ro.floor from public.rooms ro join public.residencies r on r.room_id = ro.id and r.end_date is null
    where ro.dormitory_id = p_dormitory_id
      and not exists (select 1 from public.duties d where d.dormitory_id = p_dormitory_id and d.floor = ro.floor and d.date = v_today)
  loop
    v_last := (select ro.room_number from public.duties d join public.rooms ro on ro.id = d.room_id
               where d.dormitory_id = p_dormitory_id and d.floor = v_floor order by d.date desc limit 1);
    v_room := (select ro.id from public.rooms ro
               where ro.dormitory_id = p_dormitory_id and ro.floor = v_floor
                 and exists (select 1 from public.residencies r where r.room_id = ro.id and r.end_date is null)
               order by (v_last is null or (char_length(ro.room_number), ro.room_number) > (char_length(v_last), v_last)) desc,
                        char_length(ro.room_number), ro.room_number
               limit 1);
    insert into public.duties (dormitory_id, floor, room_id, date) values (p_dormitory_id, v_floor, v_room, v_today)
    on conflict (dormitory_id, floor, date) do nothing;
  end loop;
end;
$$;

-- ------------------------------------------------------------- o'qish (ilova)
create function public.app_home(p_dormitory_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  v_uid uuid := auth.uid();
  v_admin boolean;
  v_dormitories jsonb;
  v_dormitory uuid;
  v_home jsonb;
  s public.app_scope;
begin
  if v_uid is null then raise exception 'NOT_AUTHENTICATED'; end if;
  v_admin := public.is_admin(v_uid);
  if v_admin then
    select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', name) order by is_active desc, name), '[]') into v_dormitories
    from public.dormitories;
    v_dormitory := coalesce((select id from public.dormitories where id = p_dormitory_id), (v_dormitories -> 0 ->> 'id')::uuid);
  else
    select r.dormitory_id, jsonb_build_object('dormitory', d.name, 'room', ro.room_number, 'floor', ro.floor, 'bed', r.bed,
             'checkin_start', to_char(d.checkin_start, 'HH24:MI'), 'checkin_end', to_char(d.checkin_end, 'HH24:MI'))
      into v_dormitory, v_home
    from public.residencies r join public.rooms ro on ro.id = r.room_id join public.dormitories d on d.id = r.dormitory_id
    where r.user_id = v_uid and r.end_date is null;
    if v_dormitory is not null then s := public.my_scope(null); end if;
  end if;
  return (select jsonb_build_object(
      'name', coalesce(nullif(trim(p.full_name), ''), p.email), 'role', case when v_admin then 'admin' when s.lead_floor is not null then 'leader' else 'student' end,
      'dormitories', coalesce(v_dormitories, '[]'), 'dormitory_id', v_dormitory, 'residence', v_home, 'lead_floor', s.lead_floor)
    from public.profiles p where p.id = v_uid);
end;
$$;

create function public.app_overview(p_dormitory_id uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.app_scope := public.my_scope(p_dormitory_id);
begin
  perform public.assert_manager(s);
  perform public.ensure_duties(s.dormitory_id);
  return jsonb_build_object(
    'open_requests', (select count(*) from public.requests q left join public.rooms ro on ro.id = q.room_id
                      where q.dormitory_id = s.dormitory_id and q.status in ('new','in_progress') and (s.is_admin or ro.floor = s.lead_floor)),
    'clean_score', (select round(avg(c.score), 1) from public.cleanliness c join public.rooms ro on ro.id = c.room_id
                    where ro.dormitory_id = s.dormitory_id and c.date > public.local_now()::date - 30 and (s.is_admin or ro.floor = s.lead_floor)),
    'floors', (
      with floors as (select ro.floor, count(*) rooms from public.rooms ro
                      where ro.dormitory_id = s.dormitory_id and (s.is_admin or ro.floor = s.lead_floor) group by ro.floor),
           people as (select ro.floor, count(*) n from public.residencies r join public.rooms ro on ro.id = r.room_id
                      where r.dormitory_id = s.dormitory_id and r.end_date is null group by ro.floor),
           money as (select c.floor, sum(c.amount) filter (where c.paid_at is null) debt, sum(c.amount) filter (where c.paid_at is not null) paid
                     from public.charge_rows(s.dormitory_id, null) c group by c.floor)
      select coalesce(jsonb_agg(jsonb_build_object('floor', f.floor, 'rooms', f.rooms, 'residents', coalesce(p.n, 0),
          'debt', coalesce(m.debt, 0), 'paid', coalesce(m.paid, 0), 'duty_room', ro.room_number, 'duty_done', d.reported_at is not null,
          'leader', lr.name) order by f.floor), '[]')
      from floors f left join people p on p.floor = f.floor left join money m on m.floor = f.floor
      left join public.duties d on d.dormitory_id = s.dormitory_id and d.floor = f.floor and d.date = public.local_now()::date
      left join public.rooms ro on ro.id = d.room_id
      left join lateral (
        select coalesce(nullif(trim(pr.full_name), ''), pr.email) as name
        from public.floor_leaders l join public.profiles pr on pr.id = l.user_id
        join public.residencies r on r.user_id = l.user_id and r.end_date is null and r.dormitory_id = l.dormitory_id
        join public.rooms lro on lro.id = r.room_id and lro.floor = l.floor
        where l.dormitory_id = s.dormitory_id and l.floor = f.floor) lr on true));
end;
$$;

create function public.app_residents(p_dormitory_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s public.app_scope := public.my_scope(p_dormitory_id);
begin
  perform public.assert_manager(s);
  return (select coalesce(jsonb_agg(jsonb_build_object(
      'user_id', p.id, 'name', coalesce(nullif(trim(p.full_name), ''), p.email), 'phone', p.phone,
      'floor', ro.floor, 'room', ro.room_number, 'bed', r.bed, 'manual', a.marked_by is not null,
      'status', case when a.id is null then 'missing' when a.is_inside then 'present' when a.excused then 'excused' else 'absent' end)
      order by ro.floor, char_length(ro.room_number), ro.room_number, r.bed, p.id), '[]')
    from public.residencies r join public.profiles p on p.id = r.user_id join public.rooms ro on ro.id = r.room_id
    left join public.attendance a on a.user_id = r.user_id and a.date = public.local_now()::date
    where r.dormitory_id = s.dormitory_id and r.end_date is null and (s.is_admin or ro.floor = s.lead_floor));
end;
$$;

-- shortcut: barcha qarz va oxirgi 500 ta to'langan yozuv qaytadi; yig'indilar to'liq. Ko'proq kerak bo'lsa sahifalash qo'shing.
create function public.app_charges(p_dormitory_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  s public.app_scope := public.my_scope(p_dormitory_id);
  v_manager boolean := s.is_admin or s.lead_floor is not null;
begin
  return (
    with charge as (
      select c.*, row_number() over (partition by c.paid_at is null order by c.month desc, c.paid_at desc, c.user_id) n
      from public.charge_rows(case when v_manager then s.dormitory_id end, case when not v_manager then s.uid end) c
      where not v_manager or s.is_admin or c.floor = s.lead_floor)
    select jsonb_build_object(
      'paid_sum', coalesce(sum(amount) filter (where paid_at is not null), 0), 'paid_count', count(*) filter (where paid_at is not null),
      'debt_sum', coalesce(sum(amount) filter (where paid_at is null), 0), 'debt_count', count(*) filter (where paid_at is null),
      'items', coalesce(jsonb_agg(jsonb_build_object('user_id', charge.user_id, 'name', coalesce(nullif(trim(p.full_name), ''), p.email),
          'floor', floor, 'room', room_number, 'month', month, 'amount', amount, 'paid', paid_at is not null)
          order by month desc, floor, char_length(room_number), room_number, charge.user_id) filter (where paid_at is null or n <= 500), '[]'))
    from charge join public.profiles p on p.id = charge.user_id);
end;
$$;

create function public.app_duties(p_dormitory_id uuid default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  s public.app_scope := public.my_scope(p_dormitory_id);
  v_today date := public.local_now()::date;
begin
  perform public.ensure_duties(s.dormitory_id);
  return (select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'date', d.date, 'floor', d.floor, 'room', ro.room_number,
      'done', d.reported_at is not null, 'today', d.date = v_today, 'mine', coalesce(d.room_id = s.room_id, false), 'report', d.report,
      'reported_by', coalesce(nullif(trim(p.full_name), ''), p.email), 'has_photo', d.photo is not null) order by d.date desc, d.floor), '[]')
    from public.duties d join public.rooms ro on ro.id = d.room_id left join public.profiles p on p.id = d.reported_by
    where d.dormitory_id = s.dormitory_id and d.date > v_today - 30
      and (s.is_admin or d.floor = s.lead_floor or d.room_id = s.room_id or (d.floor = s.floor and d.date = v_today)));
end;
$$;

create function public.app_cleanliness(p_dormitory_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s public.app_scope := public.my_scope(p_dormitory_id);
begin
  perform public.assert_manager(s);
  return (select coalesce(jsonb_agg(jsonb_build_object('room_id', ro.id, 'floor', ro.floor, 'room', ro.room_number,
      'id', c.id, 'score', c.score, 'comment', c.comment, 'has_photo', c.photo is not null)
      order by ro.floor, char_length(ro.room_number), ro.room_number), '[]')
    from public.rooms ro left join public.cleanliness c on c.room_id = ro.id and c.date = public.local_now()::date
    where ro.dormitory_id = s.dormitory_id and (s.is_admin or ro.floor = s.lead_floor));
end;
$$;

create function public.app_requests(p_dormitory_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s public.app_scope := public.my_scope(p_dormitory_id);
begin
  return (select coalesce(jsonb_agg(to_jsonb(q) order by q.created_at desc), '[]') from (
    select q.id, q.category, q.body, q.status, q.admin_note, q.created_at, ro.floor, ro.room_number as room,
           coalesce(nullif(trim(p.full_name), ''), p.email) as name, s.is_admin or coalesce(ro.floor = s.lead_floor, false) as can_handle
    from public.requests q join public.profiles p on p.id = q.user_id left join public.rooms ro on ro.id = q.room_id
    where q.user_id = s.uid or (q.dormitory_id = s.dormitory_id and (s.is_admin or ro.floor = s.lead_floor))
    order by q.status in ('new','in_progress') desc, q.created_at desc limit 200) q);
end;
$$;

create function public.visible_notifications(s public.app_scope)
returns setof public.notifications language sql stable security definer set search_path = public as $$
  select n.* from public.notifications n
  where n.dormitory_id = s.dormitory_id
    and (s.is_admin or n.sent_by = s.uid or n.audience in ('all','students')
         or (n.audience = 'leaders' and s.lead_floor is not null) or (n.audience = 'floor' and n.floor = s.floor))
  order by n.created_at desc limit 100;
$$;

create function public.app_notifications(p_dormitory_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare s public.app_scope := public.my_scope(p_dormitory_id);
begin
  return (select coalesce(jsonb_agg(jsonb_build_object('id', n.id, 'type', n.type, 'title', n.title, 'message', n.message, 'created_at', n.created_at,
      'read', n.sent_by is not distinct from s.uid
              or exists (select 1 from public.notification_reads x where x.notification_id = n.id and x.user_id = s.uid)) order by n.created_at desc), '[]')
    from public.visible_notifications(s) n);
end;
$$;

create function public.app_photo(p_id uuid, p_dormitory_id uuid default null)
returns text language plpgsql stable security definer set search_path = public as $$
declare
  s public.app_scope := public.my_scope(p_dormitory_id);
  v_photo text;
begin
  select x.photo into v_photo from (
    select d.photo, d.dormitory_id, d.floor, d.room_id from public.duties d where d.id = p_id
    union all
    select c.photo, ro.dormitory_id, ro.floor, ro.id from public.cleanliness c join public.rooms ro on ro.id = c.room_id where c.id = p_id) x
  where x.dormitory_id = s.dormitory_id and (s.is_admin or x.floor = s.lead_floor or x.room_id = s.room_id);
  if v_photo is null then raise exception 'PHOTO_NOT_FOUND'; end if;
  return v_photo;
end;
$$;

-- ------------------------------------------------------------ yozish (ilova)
create function public.set_floor_leader(p_dormitory_id uuid, p_floor integer, p_user_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform public.assert_admin();
  if not exists (select 1 from public.residencies r join public.rooms ro on ro.id = r.room_id
                 where r.user_id = p_user_id and r.end_date is null and r.dormitory_id = p_dormitory_id and ro.floor = p_floor) then
    raise exception 'NOT_ON_FLOOR';
  end if;
  delete from public.floor_leaders where user_id = p_user_id or (dormitory_id = p_dormitory_id and floor = p_floor);
  insert into public.floor_leaders (dormitory_id, floor, user_id, assigned_by) values (p_dormitory_id, p_floor, p_user_id, auth.uid());
end;
$$;

-- Pul o'tkazmaydi: admin qabul qilgan to'lovni qayd etadi yoki bekor qiladi (tarix saqlanadi).
create function public.set_payment(p_user_id uuid, p_month date, p_paid boolean)
returns void language plpgsql security definer set search_path = public as $$
declare v_month date := date_trunc('month', p_month)::date;
begin
  perform public.assert_admin();
  if p_paid is null then raise exception 'INVALID_STATUS'; end if;
  if p_paid then
    insert into public.payments (user_id, dormitory_id, month, amount, marked_by)
    select c.user_id, c.dormitory_id, c.month, c.amount, auth.uid()
    from public.charge_rows(null, p_user_id) c where c.month = v_month and c.paid_at is null
    on conflict (user_id, month) where voided_at is null do nothing;
  else
    update public.payments set voided_at = now(), voided_by = auth.uid()
    where user_id = p_user_id and month = v_month and voided_at is null;
  end if;
  if not found then raise exception 'PAYMENT_NOT_FOUND'; end if;
end;
$$;

create function public.submit_duty_report(p_duty_id uuid, p_report text, p_photo text default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  s public.app_scope := public.my_scope(null);
  v_report text := trim(coalesce(p_report, ''));
begin
  if v_report = '' then raise exception 'BODY_REQUIRED'; end if;
  if char_length(v_report) > 1000 then raise exception 'BODY_TOO_LONG'; end if;
  perform public.assert_photo(p_photo);
  update public.duties set report = v_report, photo = p_photo, reported_by = s.uid, reported_at = now()
  where id = p_duty_id and room_id = s.room_id and date = public.local_now()::date and reported_at is null;
  if not found then raise exception 'DUTY_CLOSED'; end if;
end;
$$;

-- p_items: [{"room_id": "...", "score": 1-5, "comment": "...", "photo": "base64 jpeg"}]
create function public.save_cleanliness(p_items jsonb, p_dormitory_id uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  s public.app_scope := public.my_scope(p_dormitory_id);
  v record;
begin
  perform public.assert_manager(s);
  for v in select * from jsonb_to_recordset(p_items) as x(room_id uuid, score integer, comment text, photo text) loop
    if not exists (select 1 from public.rooms ro where ro.id = v.room_id and ro.dormitory_id = s.dormitory_id
                   and (s.is_admin or ro.floor = s.lead_floor)) then raise exception 'NOT_ALLOWED'; end if;
    if v.score is null or v.score not between 1 and 5 then raise exception 'INVALID_SCORE'; end if;
    if char_length(v.comment) > 500 then raise exception 'BODY_TOO_LONG'; end if;
    perform public.assert_photo(v.photo);
    insert into public.cleanliness as c (room_id, date, score, comment, photo, scored_by)
    values (v.room_id, public.local_now()::date, v.score, nullif(trim(v.comment), ''), v.photo, s.uid)
    on conflict (room_id, date) do update set score = excluded.score, comment = excluded.comment,
      photo = coalesce(excluded.photo, c.photo), scored_by = excluded.scored_by, updated_at = now();
  end loop;
end;
$$;

-- p_items: [{"user_id": "...", "status": "present|absent|excused"}], faqat bugungi kun.
create function public.mark_attendance(p_items jsonb, p_dormitory_id uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  s public.app_scope := public.my_scope(p_dormitory_id);
  v record;
begin
  perform public.assert_manager(s);
  for v in select * from jsonb_to_recordset(p_items) as x(user_id uuid, status text) loop
    if v.status is null or v.status not in ('present','absent','excused') then raise exception 'INVALID_STATUS'; end if;
    if v.user_id = s.uid then raise exception 'CANNOT_CHANGE_SELF'; end if;
    if not exists (select 1 from public.residencies r join public.rooms ro on ro.id = r.room_id
                   where r.user_id = v.user_id and r.end_date is null and r.dormitory_id = s.dormitory_id
                     and (s.is_admin or ro.floor = s.lead_floor)) then raise exception 'NOT_ALLOWED'; end if;
    insert into public.attendance as a (user_id, dormitory_id, date, is_inside, excused, marked_by, checked_at)
    values (v.user_id, s.dormitory_id, public.local_now()::date, v.status = 'present', v.status = 'excused', s.uid, now())
    on conflict (user_id, date) do update set is_inside = excluded.is_inside, excused = excluded.excused,
      marked_by = excluded.marked_by, checked_at = excluded.checked_at, distance_m = null;
  end loop;
end;
$$;

create function public.send_notification(p_audience text, p_floor integer, p_type text, p_title text, p_message text, p_dormitory_id uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare
  s public.app_scope := public.my_scope(p_dormitory_id);
  v_title text := trim(coalesce(p_title, ''));
  v_message text := trim(coalesce(p_message, ''));
begin
  perform public.assert_manager(s);
  if not s.is_admin and (p_audience is distinct from 'floor' or p_floor is distinct from s.lead_floor::integer) then raise exception 'NOT_ALLOWED'; end if;
  if p_audience is null or p_audience not in ('all','students','leaders','floor') or (p_audience = 'floor') <> (p_floor is not null) then
    raise exception 'INVALID_AUDIENCE';
  end if;
  if p_type is null or p_type not in ('duty','payment','request','system') then raise exception 'INVALID_CATEGORY'; end if;
  if v_title = '' or v_message = '' then raise exception 'BODY_REQUIRED'; end if;
  if char_length(v_title) > 120 or char_length(v_message) > 1000 then raise exception 'BODY_TOO_LONG'; end if;
  insert into public.notifications (dormitory_id, audience, floor, type, title, message, sent_by)
  values (s.dormitory_id, p_audience, p_floor, p_type, v_title, v_message, s.uid);
end;
$$;

create function public.read_notifications(p_dormitory_id uuid default null)
returns void language plpgsql security definer set search_path = public as $$
declare s public.app_scope := public.my_scope(p_dormitory_id);
begin
  insert into public.notification_reads (notification_id, user_id)
  select n.id, s.uid from public.visible_notifications(s) n on conflict do nothing;
end;
$$;

-- ------------------------------------------------- mavjud funksiyalar o'zgarishi
-- Murojaatga endi admindan tashqari shu qavat sardori ham javob beradi.
create or replace function public.handle_request(p_request_id uuid, p_status text, p_admin_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare s public.app_scope;
begin
  if not public.is_admin(auth.uid()) then
    s := public.my_scope(null);
    if s.lead_floor is null or not exists (
      select 1 from public.requests q join public.rooms ro on ro.id = q.room_id
      where q.id = p_request_id and q.dormitory_id = s.dormitory_id and ro.floor = s.lead_floor) then raise exception 'NOT_ALLOWED'; end if;
  end if;
  if p_status is null or p_status not in ('in_progress','done','rejected') then raise exception 'INVALID_STATUS'; end if;
  if p_status = 'rejected' and coalesce(trim(p_admin_note), '') = '' then raise exception 'REASON_REQUIRED'; end if;
  update public.requests set status = p_status, admin_note = coalesce(nullif(trim(p_admin_note), ''), admin_note),
    handled_by = auth.uid(), updated_at = now()
  where id = p_request_id and status in ('new','in_progress');
  if not found then raise exception 'REQUEST_CLOSED'; end if;
end;
$$;

-- GPS bilan "ichkarida" chiqsa, qo'lda qo'yilgan "kelmadi/sababli" belgisi bekor bo'ladi.
create function public.clear_manual_mark()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.distance_m is not null then
    new.marked_by := null;
    new.excused := old.excused and not new.is_inside;
  end if;
  return new;
end;
$$;
create trigger attendance_clear_manual_mark before update on public.attendance
  for each row execute function public.clear_manual_mark();

drop function public.attendance_report(uuid, date);
create function public.attendance_report(p_dormitory_id uuid, p_date date)
returns table (user_id uuid, full_name text, phone text, room_number text,
               status text, distance_m integer, checked_at timestamptz, is_manual boolean)
language plpgsql stable security definer set search_path = public as $$
begin
  perform public.assert_admin();
  return query
    select p.id, coalesce(nullif(p.full_name, ''), p.email), p.phone, ro.room_number,
           case when a.id is null then 'missing' when a.is_inside then 'present' when a.excused then 'excused' else 'absent' end,
           a.distance_m, a.checked_at, a.marked_by is not null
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
revoke all on public.floor_leaders, public.payments, public.duties, public.cleanliness, public.notifications, public.notification_reads
  from anon, authenticated;
grant all on public.floor_leaders, public.payments, public.duties, public.cleanliness, public.notifications, public.notification_reads
  to service_role;
revoke execute on all functions in schema public from public, anon;
revoke execute on function
  public.assign_bed(), public.clear_manual_mark(), public.my_scope(uuid), public.assert_manager(public.app_scope), public.assert_photo(text),
  public.charge_rows(uuid, uuid), public.ensure_duties(uuid), public.visible_notifications(public.app_scope)
  from authenticated;
grant execute on function
  public.app_home(uuid), public.app_overview(uuid), public.app_residents(uuid), public.app_charges(uuid), public.app_duties(uuid),
  public.app_cleanliness(uuid), public.app_requests(uuid), public.app_notifications(uuid), public.app_photo(uuid, uuid),
  public.set_floor_leader(uuid, integer, uuid), public.set_payment(uuid, date, boolean), public.submit_duty_report(uuid, text, text),
  public.save_cleanliness(jsonb, uuid), public.mark_attendance(jsonb, uuid),
  public.send_notification(text, integer, text, text, text, uuid), public.read_notifications(uuid),
  public.attendance_report(uuid, date)
  to authenticated;
grant execute on all functions in schema public to service_role;
