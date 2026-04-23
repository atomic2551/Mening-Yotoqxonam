-- Demo yotoqxonalar (Toshkent markazida)
insert into public.dormitories (name, university, address, description, latitude, longitude, geofence_radius_meters, price_min, price_max, amenities, image_url)
values
  ('TATU Yotoqxonasi №1', 'Toshkent Axborot Texnologiyalari Universiteti', 'Amir Temur ko''chasi 108, Toshkent',
   'Markaziy joylashuvga ega zamonaviy yotoqxona. Wi-Fi, oshxona va sport zali bilan.',
   41.3411, 69.2853, 150, 400000, 800000,
   '["Wi-Fi 100 Mbps","Oshxona","Kir yuvish","Xavfsizlik 24/7","Sport zali","O''qish xonasi"]'::jsonb,
   '/dormitory-1.jpg'),
  ('O''zMU Talabalar Shaharchasi', 'O''zbekiston Milliy Universiteti', 'Universitet ko''chasi 4, Toshkent',
   'Katta hudud, yashil bog'', sokin atmosfera.',
   41.3497, 69.2050, 200, 350000, 700000,
   '["Wi-Fi 50 Mbps","Oshxona","Bog''","Kutubxona","Xavfsizlik 24/7"]'::jsonb,
   '/dormitory-2.jpg'),
  ('TDIU Yotoqxonasi', 'Toshkent Davlat Iqtisodiyot Universiteti', 'Islom Karimov ko''chasi 49, Toshkent',
   'Metro yaqinida, transport qulay.',
   41.2995, 69.2401, 120, 500000, 900000,
   '["Wi-Fi 100 Mbps","Konditsioner","Oshxona","Kir yuvish","O''qish xonasi"]'::jsonb,
   '/dormitory-3.jpg')
on conflict do nothing;

-- Demo xonalar
insert into public.rooms (dormitory_id, room_number, capacity, occupied, price_per_month, gender)
select id, '101', 4, 2, 400000, 'male' from public.dormitories where name = 'TATU Yotoqxonasi №1'
union all
select id, '102', 3, 1, 500000, 'male' from public.dormitories where name = 'TATU Yotoqxonasi №1'
union all
select id, '103', 2, 0, 800000, 'female' from public.dormitories where name = 'TATU Yotoqxonasi №1'
union all
select id, '201', 4, 4, 350000, 'male' from public.dormitories where name = 'O''zMU Talabalar Shaharchasi'
union all
select id, '202', 3, 1, 500000, 'female' from public.dormitories where name = 'O''zMU Talabalar Shaharchasi'
union all
select id, '301', 2, 0, 900000, 'any' from public.dormitories where name = 'TDIU Yotoqxonasi'
union all
select id, '302', 4, 2, 500000, 'male' from public.dormitories where name = 'TDIU Yotoqxonasi'
on conflict do nothing;
