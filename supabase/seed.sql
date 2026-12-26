-- Faqat lokal ishlab chiqish va demo uchun. Mijoz bazasiga yuklanmaydi.
insert into public.dormitories (name, university, address, description, latitude, longitude, geofence_radius_m, price_min, price_max, gender, amenities) values
('Namuna yotoqxona 1', 'Namuna universiteti', 'Qarshi sh., 1-namuna ko''chasi', 'Demo yozuv: aralash yotoqxona.', 38.8606, 65.7891, 150, 450000, 750000, 'mixed', '["Wi-Fi","Kir yuvish","Oshxona","O''qish xonasi"]'),
('Namuna yotoqxona 2', 'Namuna universiteti', 'Qarshi sh., 2-namuna ko''chasi', 'Demo yozuv: qizlar yotoqxonasi.', 38.8650, 65.8010, 120, 500000, 800000, 'female', '["Wi-Fi","Oshxona","Kutubxona"]');

insert into public.rooms (dormitory_id, room_number, capacity, offline_occupied, price)
select id, (100 + g)::text, 2, case when g < 3 then 2 else 0 end, 550000 from public.dormitories, generate_series(1, 6) g where name = 'Namuna yotoqxona 1';
insert into public.rooms (dormitory_id, room_number, capacity, offline_occupied, price)
select id, 'A' || g, 3, 1, 650000 from public.dormitories, generate_series(1, 4) g where name = 'Namuna yotoqxona 2';
