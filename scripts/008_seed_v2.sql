-- Demo yotoqxonalar
insert into public.dormitories (name, university, address, description, image_url, latitude, longitude, geofence_radius_m, price_min, price_max, total_capacity, available_spots, rating, gender, amenities) values
(
  'Talabalar Shaharchasi 1',
  'TATU',
  'Toshkent sh., Amir Temur ko''chasi 108',
  'Zamonaviy, tozalik darajasi yuqori, talaba markazli yotoqxona. Wi-Fi, sport zali va 24/7 xavfsizlik mavjud.',
  'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=1200&q=80',
  41.3111, 69.2797, 150,
  450000, 750000, 320, 42, 4.60, 'mixed',
  '["Wi-Fi 100 Mbps","Kir yuvish","Oshxona","Sport zali","O''qish xonasi","24/7 xavfsizlik"]'::jsonb
),
(
  'TDIU Yotoqxonasi',
  'TDIU',
  'Toshkent sh., Islom Karimov ko''chasi 49',
  'Iqtisodiyot universiteti markazidagi qulay yotoqxona. Universitetga piyoda 5 daqiqa.',
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80',
  41.3275, 69.2401, 200,
  400000, 650000, 280, 28, 4.30, 'mixed',
  '["Wi-Fi 50 Mbps","Kir yuvish","Oshxona","O''qish xonasi"]'::jsonb
),
(
  'Aёllar Yotoqxonasi #3',
  'O''zMU',
  'Toshkent sh., Universitet ko''chasi 4',
  'Faqat qiz talabalar uchun. Xavfsizlik va tozalik yuqori darajada.',
  'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80',
  41.3500, 69.2034, 120,
  500000, 800000, 240, 15, 4.80, 'female',
  '["Wi-Fi 100 Mbps","Kir yuvish","Oshxona","24/7 xavfsizlik","Kutubxona","Dam olish xonasi"]'::jsonb
);

-- Xonalar (har bir yotoqxona uchun bir nechta)
insert into public.rooms (dormitory_id, room_number, capacity, occupied, price)
select d.id, '10'||g, 2, case when g < 3 then 2 else 1 end, 550000
from public.dormitories d, generate_series(1, 6) as g
where d.name = 'Talabalar Shaharchasi 1';

insert into public.rooms (dormitory_id, room_number, capacity, occupied, price)
select d.id, '20'||g, 3, case when g < 4 then 3 else 1 end, 480000
from public.dormitories d, generate_series(1, 6) as g
where d.name = 'Talabalar Shaharchasi 1';

insert into public.rooms (dormitory_id, room_number, capacity, occupied, price)
select d.id, '1'||g, 2, case when g in (1,2,5) then 2 else 0 end, 520000
from public.dormitories d, generate_series(1, 6) as g
where d.name = 'TDIU Yotoqxonasi';

insert into public.rooms (dormitory_id, room_number, capacity, occupied, price)
select d.id, 'A'||g, 2, case when g < 5 then 2 else 1 end, 650000
from public.dormitories d, generate_series(1, 6) as g
where d.name = 'Aёllar Yotoqxonasi #3';
