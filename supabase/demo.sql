-- Faqat lokal baza uchun namunaviy ma'lumot: 4 qavat, 64 talaba, to'lovlar, navbat, tozalik, murojaat, xabarnoma.
-- Ishlatish: README, "Demo ma'lumot". Bu talabalarga parol berilmaydi, ular bilan kirib bo'lmaydi.
do $$
declare
  v_dorm uuid := (select id from public.dormitories where name = 'Namuna yotoqxona 1');
  v_today date := public.local_now()::date;
  v_first text[] := array['Jasur','Bobur','Sardor','Ulugbek','Sanjar','Dilshod','Eldor','Timur','Mansur','Otabek','Kamol','Ravshan','Sherzod','Alisher','Doniyor','Javlon'];
  v_last text[] := array['Karimov','Rahimov','Usmonov','Toshmatov','Qodirov','Mirzayev','Hasanov','Yusupov','Nazarov','Ergashev','G''ulomov','Jo''rayev','Komilov','Sobirov'];
begin
  if v_dorm is null then raise exception 'Namuna yotoqxona 1 topilmadi: bu skript faqat lokal demo bazaga'; end if;
  if exists (select 1 from auth.users where email = 'namuna01@yotoqxona.test') then raise exception 'Demo ma''lumot allaqachon yuklangan'; end if;

  update public.dormitories set payments_from = v_today - interval '4 months' where id = v_dorm;
  insert into public.rooms (dormitory_id, room_number, capacity, price)
  select v_dorm, (f * 100 + r)::text, 4, 250000 from generate_series(1, 4) f, generate_series(11, 14) r;

  insert into auth.users (instance_id, id, aud, role, email, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
                          confirmation_token, recovery_token, email_change, email_change_token_new)
  select '00000000-0000-0000-0000-000000000000', gen_random_uuid(), 'authenticated', 'authenticated', 'namuna' || lpad(n::text, 2, '0') || '@yotoqxona.test', now(),
         '{"provider":"email","providers":["email"]}', jsonb_build_object('full_name', v_first[1 + n % 16] || ' ' || v_last[1 + n % 14]), now(), now(), '', '', '', ''
  from generate_series(1, 64) n;
  update public.profiles set gender = 'male', phone = '+99890' || lpad((1000000 + 7919 * substring(email from '\d+')::int)::text, 7, '0')
  where email like 'namuna%@yotoqxona.test';

  insert into public.residencies (user_id, dormitory_id, room_id, start_date)
  select p.id, v_dorm, ro.id, v_today - interval '4 months'
  from (select id, row_number() over (order by email) - 1 n from public.profiles where email like 'namuna%@yotoqxona.test') p
  join (select id, row_number() over (order by room_number) - 1 n from public.rooms where dormitory_id = v_dorm and room_number ~ '^[1-4]1[1-4]$') ro on ro.n = p.n / 4;

  insert into public.floor_leaders (dormitory_id, floor, user_id)
  select distinct on (ro.floor) v_dorm, ro.floor, r.user_id
  from public.residencies r join public.rooms ro on ro.id = r.room_id join public.profiles p on p.id = r.user_id
  where p.email like 'namuna%' and ro.floor > 1 order by ro.floor, ro.room_number, r.bed;

  insert into public.payments (user_id, dormitory_id, month, amount, paid_at)
  select c.user_id, v_dorm, c.month, c.amount, c.month + interval '4 days'
  from public.charge_rows(v_dorm, null) c
  where c.month < date_trunc('month', v_today) and abs(hashtext(c.user_id::text || c.month)) % 100 < 88
     or c.month = date_trunc('month', v_today) and abs(hashtext(c.user_id::text)) % 100 < 60;

  insert into public.duties (dormitory_id, floor, room_id, date, report, reported_by, reported_at)
  select v_dorm, ro.floor, ro.id, v_today - d, case when d <> 3 then 'Xona tozalandi va tekshirildi.' end,
         case when d <> 3 then (select user_id from public.residencies where room_id = ro.id and end_date is null limit 1) end,
         case when d <> 3 then (v_today - d + time '21:30') at time zone 'Asia/Tashkent' end
  from generate_series(1, 6) d
  join (select id, floor, (row_number() over (partition by floor order by room_number) - 1) n from public.rooms
        where dormitory_id = v_dorm and room_number ~ '^[1-4]1[1-4]$') ro on ro.n = (6 - d) % 4;

  insert into public.cleanliness (room_id, date, score, comment)
  select id, v_today - d, 3 + abs(hashtext(id::text || d)) % 3, case when d = 1 then 'Tekshirildi' end
  from public.rooms, generate_series(1, 5) d where dormitory_id = v_dorm and room_number ~ '^[1-4]1[1-4]$';

  insert into public.attendance (user_id, dormitory_id, date, is_inside, distance_m, checked_at)
  select r.user_id, v_dorm, v_today - d, h < 92, case when h < 92 then h else 400 + h end, (v_today - d + time '20:15' + h * interval '1 minute') at time zone 'Asia/Tashkent'
  from generate_series(0, 6) d, public.residencies r join public.profiles p on p.id = r.user_id,
       lateral (select abs(hashtext(r.user_id::text || d)) % 100 h) x
  where p.email like 'namuna%' and (d > 0 or h < 70) on conflict do nothing;

  insert into public.requests (user_id, dormitory_id, room_id, category, body, status, admin_note, created_at)
  select r.user_id, v_dorm, r.room_id, x.category, x.body, x.status, x.note, now() - x.n * interval '7 hours'
  from (values (1, 'repair', 'Jo''mrakdan suv oqyapti.', 'new', null), (2, 'internet', 'Wi-Fi kechqurun uzilib qolyapti.', 'in_progress', 'Provayderga xabar berildi.'),
               (3, 'cleaning', 'Yo''lakdagi chiqindi idishi to''lgan.', 'new', null), (4, 'repair', 'Deraza yopilmayapti.', 'done', 'Usta tuzatdi.')) x(n, category, body, status, note)
  join lateral (select r.* from public.residencies r join public.rooms ro on ro.id = r.room_id
                where r.dormitory_id = v_dorm and ro.floor = x.n and ro.room_number like '_1_' order by ro.room_number, r.bed limit 1) r on true;

  insert into public.notifications (dormitory_id, audience, type, title, message, created_at) values
    (v_dorm, 'all', 'system', 'Yotoqxonaga xush kelibsiz!', 'O''quv yili boshlanishi munosabati bilan barcha talabalarni tabriklaymiz.', now() - interval '3 days'),
    (v_dorm, 'students', 'payment', 'To''lov eslatmasi', 'Joriy oy uchun yotoqxona to''lovini 15-sanagacha amalga oshiring.', now() - interval '1 day');
end;
$$;
